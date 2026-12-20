import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

const publicOrigin = 'https://marcelohdjusto.com';
const allowedHosts = new Set([
  'marcelohdjusto.com',
  'www.marcelohdjusto.com',
  'localhost',
  '127.0.0.1',
]);
const allowedOrigins = new Set([
  'https://marcelohdjusto.com',
  'https://www.marcelohdjusto.com',
]);
const defaultStaticRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist');
const contentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.jpeg', 'image/jpeg'],
  ['.jpg', 'image/jpeg'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.md', 'text/markdown; charset=utf-8'],
  ['.pdf', 'application/pdf'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.webp', 'image/webp'],
  ['.xml', 'application/xml; charset=utf-8'],
]);

const getPublicPages = async (staticRoot) => {
  const sitemap = await readFile(path.join(staticRoot, 'sitemap.xml'), 'utf8');
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, location]) => {
    const url = new URL(location);
    if (url.origin !== publicOrigin) {
      throw new Error(`Unexpected sitemap origin: ${url.origin}`);
    }
    return url.pathname;
  });

  if (!pages.includes('/')) {
    throw new Error('The sitemap must include the portfolio homepage.');
  }

  return [...new Set(pages)].sort();
};

const createMcpRequestHandler = (staticRoot, publicPages) => {
  const handler = createMcpHandler(() => {
    const server = new McpServer({
      name: 'marcelo-henrique-portfolio',
      version: '1.0.0',
    });

    server.registerTool(
      'get_portfolio_overview',
      {
        title: 'Get portfolio overview',
        description: 'Read the public Markdown overview of Marcelo Henrique’s portfolio.',
        inputSchema: z.object({}),
      },
      async () => ({
        content: [
          {
            type: 'text',
            text: await readFile(path.join(staticRoot, 'index.md'), 'utf8'),
          },
        ],
      })
    );

    server.registerTool(
      'list_public_pages',
      {
        title: 'List public portfolio pages',
        description: 'List the public portfolio and project URLs from its sitemap.',
        inputSchema: z.object({}),
      },
      async () => ({
        content: [
          {
            type: 'text',
            text: publicPages.map((page) => new URL(page, publicOrigin).href).join('\n'),
          },
        ],
      })
    );

    return server;
  }, { responseMode: 'json' });

  return { handler, nodeHandler: toNodeHandler(handler) };
};

const sendText = (response, status, text, method) => {
  const body = Buffer.from(text);
  response.writeHead(status, {
    'Content-Length': body.length,
    'Content-Type': 'text/plain; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(method === 'HEAD' ? undefined : body);
};

const getHostName = (hostHeader) => {
  if (!hostHeader) return null;

  try {
    return new URL(`http://${hostHeader}`).hostname.toLowerCase();
  } catch {
    return null;
  }
};

const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  try {
    const parsedOrigin = new URL(origin);
    if (allowedOrigins.has(parsedOrigin.origin)) return true;
    return (
      parsedOrigin.protocol === 'http:' &&
      ['localhost', '127.0.0.1'].includes(parsedOrigin.hostname)
    );
  } catch {
    return false;
  }
};

const getRequestPath = (requestUrl) => {
  try {
    return decodeURIComponent(requestUrl.pathname);
  } catch {
    return null;
  }
};

const getStaticFilePath = (staticRoot, requestPath) => {
  const segments = requestPath.split('/').filter(Boolean);
  if (segments.some((segment) => segment.startsWith('.') && segment !== '.well-known')) {
    return null;
  }

  const filePath = path.resolve(staticRoot, `.${requestPath}`);
  const relativePath = path.relative(staticRoot, filePath);
  if (
    relativePath === '..' ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    return null;
  }

  return filePath;
};

const acceptsMarkdown = (acceptHeader = '') =>
  acceptHeader.split(',').some((entry) => {
    const [mediaType, ...parameters] = entry.trim().split(';');
    if (mediaType.toLowerCase() !== 'text/markdown') return false;
    const quality = parameters.find((parameter) => parameter.trim().startsWith('q='));
    return !quality || Number(quality.trim().slice(2)) > 0;
  });

const serveFile = async (request, response, filePath, status, extraHeaders = {}) => {
  let fileInfo;
  try {
    fileInfo = await stat(filePath);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false;
    throw error;
  }

  if (!fileInfo.isFile()) return false;

  response.writeHead(status, {
    'Cache-Control': 'public, max-age=300',
    'Content-Length': fileInfo.size,
    'Content-Type': contentTypes.get(path.extname(filePath).toLowerCase()) ?? 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });

  if (request.method === 'HEAD') {
    response.end();
    return true;
  }

  const stream = createReadStream(filePath);
  stream.on('error', (error) => {
    console.error(`Failed to stream ${filePath}`, error);
    response.destroy(error);
  });
  stream.pipe(response);
  return true;
};

const respondNotFound = async (request, response, staticRoot) => {
  const errorPage = path.join(staticRoot, '404.html');
  if (!(await serveFile(request, response, errorPage, 404))) {
    sendText(response, 404, 'Not Found', request.method);
  }
};

const applyHomepageHeaders = (response) => {
  response.setHeader(
    'Link',
    '<https://marcelohdjusto.com/llms.txt>; rel="describedby", <https://marcelohdjusto.com/index.md>; rel="alternate"; type="text/markdown"'
  );
  response.setHeader('Vary', 'Accept');
};

const handleMcpRequest = async (request, response, nodeHandler) => {
  const hostname = getHostName(request.headers.host);
  const origin = request.headers.origin;

  if (!hostname || !allowedHosts.has(hostname) || !isAllowedOrigin(origin)) {
    sendText(response, 403, 'Forbidden', request.method);
    return;
  }

  if (origin) {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    response.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, MCP-Protocol-Version, MCP-Session-Id, Last-Event-ID, Authorization'
    );
    response.setHeader('Access-Control-Expose-Headers', 'MCP-Protocol-Version, MCP-Session-Id');
    response.setHeader('Vary', 'Origin');
  }

  response.setHeader('Cache-Control', 'no-store');

  if (request.method === 'OPTIONS') {
    response.writeHead(204);
    response.end();
    return;
  }

  if (!['GET', 'POST', 'DELETE'].includes(request.method)) {
    response.setHeader('Allow', 'GET, POST, DELETE, OPTIONS');
    sendText(response, 405, 'Method Not Allowed', request.method);
    return;
  }

  await nodeHandler(request, response);
};

export async function createPortfolioServer({ staticRoot = defaultStaticRoot } = {}) {
  const resolvedStaticRoot = path.resolve(staticRoot);
  const publicPages = await getPublicPages(resolvedStaticRoot);
  const { handler: mcpHandler, nodeHandler } = createMcpRequestHandler(
    resolvedStaticRoot,
    publicPages
  );

  const server = createServer((request, response) => {
    const dispatch = async () => {
      let requestUrl;
      try {
        requestUrl = new URL(request.url ?? '/', 'http://localhost');
      } catch {
        sendText(response, 400, 'Bad Request', request.method);
        return;
      }

      if (requestUrl.origin !== 'http://localhost') {
        sendText(response, 400, 'Bad Request', request.method);
        return;
      }

      const requestPath = getRequestPath(requestUrl);
      if (requestPath === null) {
        sendText(response, 400, 'Bad Request', request.method);
        return;
      }

      if (requestPath === '/mcp') {
        await handleMcpRequest(request, response, nodeHandler);
        return;
      }

      if (!['GET', 'HEAD'].includes(request.method)) {
        response.setHeader('Allow', 'GET, HEAD');
        sendText(response, 405, 'Method Not Allowed', request.method);
        return;
      }

      const normalizedPath =
        requestPath.length > 1 ? requestPath.replace(/\/+$/, '') : requestPath;
      const isHomepage = normalizedPath === '/';
      const extraHeaders = {};

      if (isHomepage) {
        applyHomepageHeaders(response);
        extraHeaders.Link = response.getHeader('Link');
        extraHeaders.Vary = response.getHeader('Vary');
      }

      const requestedFile =
        isHomepage && acceptsMarkdown(request.headers.accept)
          ? path.join(resolvedStaticRoot, 'index.md')
          : getStaticFilePath(resolvedStaticRoot, requestPath);

      if (requestedFile && (await serveFile(request, response, requestedFile, 200, extraHeaders))) {
        return;
      }

      if (publicPages.includes(normalizedPath)) {
        if (await serveFile(request, response, path.join(resolvedStaticRoot, 'index.html'), 200, extraHeaders)) {
          return;
        }
      }

      await respondNotFound(request, response, resolvedStaticRoot);
    };

    void dispatch().catch((error) => {
      console.error('Request handling failed', error);
      if (response.headersSent) {
        response.destroy(error);
      } else {
        sendText(response, 500, 'Internal Server Error', request.method);
      }
    });
  });

  server.once('close', () => {
    void mcpHandler.close().catch((error) => {
      console.error('Failed to close MCP handler', error);
    });
  });

  return server;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  const port = Number(process.env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT value: ${process.env.PORT}`);
  }

  const server = await createPortfolioServer();
  server.on('error', (error) => {
    console.error('Portfolio server failed', error);
    process.exitCode = 1;
  });
  server.listen(port, '0.0.0.0', () => {
    console.info(`Portfolio server listening on port ${port}`);
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      server.close((error) => {
        if (error) {
          console.error('Failed to stop portfolio server cleanly', error);
          process.exitCode = 1;
        }
      });
    });
  }
}
