import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const projects = [
  {
    title: 'medhaX / Medha Scribe — Clinical Documentation',
    meta: 'Claude via Bedrock · Google ADK · Multi-Platform',
    desc: 'Cross-platform clinical documentation suite — Chrome Extension, Angular web app with SSR, and Flutter mobile app.',
    achievements: [
      'Claude Sonnet + Vision via Amazon Bedrock using aioboto3 bedrock-runtime client',
      'Google ADK ParallelAgent running 5 concurrent LlmAgents for patient overviews',
      '12+ production system prompts with XML-structured guidelines and template interpolation',
      'Real-time voice transcription with multi-provider fallback chains (AssemblyAI → Sarvam → GPT-4o)',
      'Ops insights dashboards: AI vs doctor output with multi-dimensional scoring',
      'Langfuse observability with trace hierarchy across Claude, GPT-5, and Gemini',
    ],
    arch: 'Google ADK agent architecture with ParallelAgent for concurrent processing. History summarization agent compacts conversation for context window management.',
    tags: ['Claude via Bedrock', 'Google ADK', 'Angular', 'Flutter', 'pgvector', 'Langfuse'],
    downloadLabel: 'Real-Time Voice Transcription — Technical Overview',
    downloadUrl: import.meta.env.BASE_URL + 'medhaX_Voice_Transcription.pdf',
  },
  {
    title: 'DataChat AI — Conversational Analytics',
    meta: 'Claude Agent SDK · 20 MCP Servers · 9 Subagents',
    desc: 'Agentic AI platform for natural-language data exploration. Users ask questions and receive auto-generated visualizations and insights.',
    achievements: [
      'Two-tier architecture: thin router (~350 tokens) classifies intent, complex queries dispatched to orchestrator with 40-turn limit',
      'Built 20 custom MCP servers using FastMCP, all running in-process via McpSdkServerConfig',
      '9 specialized subagents with scoped tool access, turn budgets, and hook-based governance',
      'Parallel analysis engine with bounded worker pools and cross-slice synthesis',
      'Session resume for conversation continuity across WebSocket connections',
      'Per-model token tracking with Langfuse batch tracing',
    ],
    arch: 'Progressive disclosure prompt architecture — thin router always-on, full playbook loaded on demand. Sonnet for orchestrator, Haiku for subagents.',
    tags: ['Claude Agent SDK', 'FastMCP', 'LlamaIndex', 'Langfuse', 'FastAPI', 'PostgreSQL'],
  },
  {
    title: 'AI Force — Agent Builder Platform',
    meta: 'Anthropic API · Kata VM Sandbox · Script Compiler',
    desc: 'No-code platform for building, testing, and deploying AI agents through a co-pilot-driven conversational interview.',
    achievements: [
      'AnthropicFoundry client with messages.stream() and messages.create() for direct Claude API access',
      'Claude Agent SDK with query() async generator and 50-turn orchestrator loops',
      'Kata VM-isolated sandboxes (runtimeClassName: kata-vm-isolation) with warm pod pools',
      'LLM-powered script compiler: classification → compilation → merge → drift detection → AST validation',
      'Two execution paths: PATH_A (deterministic replay) and PATH_B (full agentic loop)',
      'Script drift detection using LLM-as-judge pattern',
    ],
    arch: 'Dual-path execution model. Compiled scripts replay deterministically; novel runs use full Agent SDK loop with 50 max turns and all MCP tools.',
    tags: ['Anthropic API', 'Claude Agent SDK', 'Kata VM', 'React', 'FastAPI', 'Azure AI Foundry'],
  },
  {
    title: 'AIRO — Healthcare Analytics Dashboard',
    meta: 'Azure OpenAI · LlamaIndex RAG · Enterprise BI',
    desc: 'Enterprise BI dashboards for hospital KPIs — clinical, operational, and financial metrics.',
    achievements: [
      'Hybrid RAG with BM25 + vector search and Reciprocal Rank Fusion (k=60)',
      'LLM-powered query expansion and reranking for improved retrieval',
      'Multi-layer Redis caching with manual invalidation and sub-second dashboard loads',
      'YML-based semantic layer editor with Monaco Editor integration',
      'Azure AD JWT authentication with RBAC and per-dashboard tile-level access',
      'CI/CD via GitHub Actions to AKS with Docker Buildx and rolling updates',
    ],
    arch: 'Angular frontend with ECharts visualizations + FastAPI backend with OLAP connectors to Databricks, Druid, and Trino.',
    tags: ['Azure OpenAI', 'LlamaIndex', 'Angular', 'Redis', 'AKS', 'GitHub Actions'],
  },
]

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
}

function ProjectCard({ project, index }) {
  const [open, setOpen] = useState(false)

  return (
    <motion.div
      className="project-card"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <div className="project-header" onClick={() => setOpen(!open)}>
        <div>
          <h3>{project.title}</h3>
          <div className="project-meta">{project.meta}</div>
          {!open && <p style={{ fontSize: 13, color: 'var(--text-ter)', marginTop: 6, lineHeight: 1.5 }}>{project.desc}</p>}
        </div>
        <span className={`project-expand ${open ? 'open' : ''}`}>+</span>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div className="project-body-inner">
              <div className="project-detail-section">
                <h4 className="project-detail-label">Key Technical Achievements</h4>
                <ul className="project-achievements">
                  {project.achievements.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div className="project-detail-section">
                <h4 className="project-detail-label">Architecture</h4>
                <p style={{ fontSize: 14, color: 'var(--text-sec)', lineHeight: 1.65 }}>{project.arch}</p>
              </div>
              <div className="project-tags">
                {project.tags.map((t) => (
                  <span className="tag" key={t}>{t}</span>
                ))}
              </div>
              {project.downloadUrl && (
                <a
                  className="project-download"
                  href={project.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                >
                  📄 {project.downloadLabel}
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function Projects() {
  return (
    <section className="section section-alt" id="projects">
      <div className="container">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-label">Production Applications</div>
          <h2 className="section-title">4 Shipped Products</h2>
          <p className="section-desc">
            Built at Medha Analytics AI (NH) — enterprise healthcare platforms serving
            doctors, clinicians, and hospital administrators.
          </p>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {projects.map((p, i) => (
            <ProjectCard key={p.title} project={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
