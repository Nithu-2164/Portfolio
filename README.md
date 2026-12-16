# Nithish Kumar — AI Engineer Portfolio

Interactive portfolio showcasing production agentic AI systems built with the Claude Agent SDK, custom MCP servers, and hybrid RAG pipelines.

**Live:** [nithu-2164.github.io/Portfolio](https://nithu-2164.github.io/Portfolio/)

## What's Inside

- **Multi-Agent Orchestration** — Two-tier architecture with 9 subagents, hook governance, and progressive disclosure prompting
- **20+ Custom MCP Servers** — Built with FastMCP, running in-process via McpSdkServerConfig
- **Hybrid RAG Pipeline** — pgvector + BM25 with Reciprocal Rank Fusion and LLM reranking
- **4 Production Apps** — Clinical documentation, conversational analytics, agent builder, enterprise dashboards

## Tech Stack

React · Vite · Framer Motion · GitHub Pages

## Run Locally

```bash
npm install
npm run dev
```

## Deploy

```bash
npm run build
npx gh-pages -d dist
```
