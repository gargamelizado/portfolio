# Portfolio

<div align="center">

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
[![Portfolio](https://img.shields.io/badge/Status-Online-34D399?style=for-the-badge)](https://github.com/gargamelizado/portfolio)

</div>

Olá! Sou Marcelo, desenvolvedor front-end com foco em interfaces modernas, experiências digitais funcionais e desenvolvimento de projetos com foco em usabilidade e visual profissional.

Este repositório reúne meu portfólio pessoal, com uma seleção de projetos, estudos e demonstrações desenvolvidas ao longo da minha trajetória.

## Conecte-se comigo

- [GitHub](https://github.com/gargamelizado)
- [LinkedIn](https://www.linkedin.com/in/marcelo-g-48b6b5302/)

## Visão geral

A aplicação funciona como uma vitrine digital para apresentar:

- landing pages
- projetos de estudo e prática
- interfaces comerciais
- aplicações em React
- demonstrações de projetos e entregas visuais

A ideia é mostrar cada trabalho com contexto, tecnologias utilizadas, links relevantes e uma visualização prática em ambiente web.

## Tecnologias

<div align="center">

| Categoria | Tecnologias |
|---|---|
| Front-end | React, JavaScript, CSS, HTML |
| Build & tooling | Vite, ESLint, Vitest |
| Navegação | React Router |
| Deploy | Hostinger Node.js |

</div>

## Projetos em destaque

### 1. Burger Heaven
- Descrição: landing page comercial para hamburgueria com foco em identidade visual, apresentação do cardápio e conversão.
- Stack: HTML5, CSS3, responsividade
- Demonstração: disponível na aplicação

### 2. Clínica Médica
- Descrição: website institucional para clínica, com foco em organização visual, credibilidade e apresentação de serviços.
- Stack: HTML5, CSS3
- Demonstração: disponível na aplicação

## Requisitos

Antes de executar o projeto, certifique-se de que o ambiente possui:

- Node.js 18+
- npm

## Instalação

```bash
npm install
```

## Scripts disponíveis

```bash
npm run dev
```

Inicia o servidor de desenvolvimento local.

```bash
npm run build
```

Gera a build de produção da aplicação.

```bash
npm run preview
```

Prepara e disponibiliza a build para visualização local.

```bash
npm run test
```

Executa a suíte de testes do projeto.

```bash
npm run lint
```

Valida o código com ESLint.

## Deploy na Hostinger

Execute a aplicação como um serviço Node.js (não no modo de publicação estática):

- Node.js 22
- Build: `npm run build`
- Arquivo de entrada: `server.js` (ou comando de início `npm start`)
- O servidor entrega os arquivos de `dist/` e o endpoint MCP em `/mcp`.

O Server Card fica em `/.well-known/mcp/server-card.json`. O servidor MCP oferece ferramentas
somente de leitura para consultar o resumo do portfólio e listar as páginas públicas.

## Estrutura do projeto

```text
portfolio/
├── src/
│   ├── components/
│   ├── data/
│   ├── router/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── public/
├── scripts/
├── package.json
├── vite.config.js
├── index.html
├── eslint.config.js
├── README.md
├── vercel.json
└── .gitignore
```

## Como executar localmente

1. Instale as dependências:

```bash
npm install
```

2. Inicie a aplicação:

```bash
npm run dev
```

3. Acesse a URL exibida no terminal, normalmente:

```text
http://localhost:5173
```

## Observações

- A preparação das demonstrações dos projetos é executada automaticamente antes do desenvolvimento e da build.
- A aplicação inclui navegação por rotas e páginas de demonstração para cada item do portfólio.
- O projeto está preparado para deploy em ambientes como Vercel.

## Licença

Este projeto é de uso pessoal e acadêmico. Caso queira reutilizar parte do código ou do conteúdo, entre em contato antes de utilizar em ambiente comercial.
