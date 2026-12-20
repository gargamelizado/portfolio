import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import path from 'node:path';
import { createPortfolioServer } from '../server.js';

const staticRoot = path.resolve(process.cwd(), 'public');
let server;
let baseUrl;

beforeAll(async () => {
  server = await createPortfolioServer({ staticRoot });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  if (!server?.listening) return;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

const postMcp = (payload, origin) =>
  fetch(`${baseUrl}/mcp`, {
    method: 'POST',
    headers: {
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
      ...(origin ? { Origin: origin } : {}),
    },
    body: JSON.stringify(payload),
  });

describe('portfolio server', () => {
  it('serves the MCP server card with a real endpoint and read-only tools', async () => {
    const response = await fetch(`${baseUrl}/.well-known/mcp/server-card.json`);
    const card = await response.json();

    expect(response.status).toBe(200);
    expect(card.endpoint).toBe('https://marcelohdjusto.com/mcp');
    expect(card.capabilities.tools.map((tool) => tool.name)).toEqual([
      'get_portfolio_overview',
      'list_public_pages',
    ]);
  });

  it('serves Markdown when requested and advertises the alternate resources', async () => {
    const response = await fetch(`${baseUrl}/`, {
      headers: { Accept: 'text/markdown, text/plain;q=0.5' },
    });
    const body = await response.text();

    expect(response.headers.get('content-type')).toContain('text/markdown');
    expect(response.headers.get('link')).toContain('/llms.txt');
    expect(body).toContain('# Marcelo Henrique');
  });

  it('returns a real 404 for paths outside the sitemap', async () => {
    const response = await fetch(`${baseUrl}/missing-agent-page`);

    expect(response.status).toBe(404);
  });

  it('rejects an untrusted MCP Origin', async () => {
    const response = await postMcp(
      { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} },
      'https://untrusted.example'
    );

    expect(response.status).toBe(403);
  });

  it('handles MCP initialization and exposes read-only portfolio tools', async () => {
    const initializeResponse = await postMcp({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-11-25',
        capabilities: {},
        clientInfo: { name: 'portfolio-test-client', version: '1.0.0' },
      },
    });
    const initializeResult = await initializeResponse.json();

    expect(initializeResponse.status).toBe(200);
    expect(initializeResult.result.serverInfo.name).toBe('marcelo-henrique-portfolio');

    const listResponse = await postMcp({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/list',
      params: {},
    });
    const listResult = await listResponse.json();

    expect(listResult.result.tools.map((tool) => tool.name)).toEqual([
      'get_portfolio_overview',
      'list_public_pages',
    ]);

    const callResponse = await postMcp({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'get_portfolio_overview', arguments: {} },
    });
    const callResult = await callResponse.json();

    expect(callResult.result.content[0].text).toContain('# Marcelo Henrique');
  });
});
