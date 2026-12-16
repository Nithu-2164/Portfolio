import { useState, useRef, useEffect } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import Modal from './Modal'

const subagents = [
  {
    name: 'metric-extractor',
    model: 'Haiku',
    turns: 10,
    icon: '🎯',
    desc: 'Resolves natural-language queries to metric IDs with confidence scoring. Handles access-denied metrics, cube selection rules, and dimension identification.',
    tools: ['metric-search', 'dimension-search'],
    promptSnippet: 'You are a metric resolution specialist. Given a user query, extract the intended metrics with confidence scores. Apply CUBE SELECTION RULES and ACCESS-DENIED handling.',
  },
  {
    name: 'data-analyzer',
    model: 'Sonnet',
    turns: 20,
    icon: '⚡',
    desc: 'The workhorse — builds and executes data pipelines on resolved metrics. Handles query construction, data fetching, and statistical analysis.',
    tools: ['query-commands', 'compute-analysis', 'code-interpreter', 'execute-query-commands', '+10 more'],
    promptSnippet: 'You are a senior data analyst. Build pipelines to answer the analytical question. Use deterministic compute when possible, code-interpreter for custom analysis.',
  },
  {
    name: 'insights-analyzer',
    model: 'Haiku',
    turns: 5,
    icon: '💡',
    desc: 'Generates business insights from analysis results. Interprets trends, comparisons, and anomalies in domain-specific context.',
    tools: ['synthesize'],
    promptSnippet: 'Analyze the data results and generate 3-5 key business insights. Focus on trends, anomalies, and actionable patterns.',
  },
  {
    name: 'root-cause',
    model: 'Haiku',
    turns: 5,
    icon: '🔍',
    desc: 'Identifies why a metric changed. Analyzes dimensional breakdowns to find contributing factors and their relative impact.',
    tools: ['compute-analysis', 'synthesize'],
    promptSnippet: 'Given the metric change, analyze dimensional breakdowns to identify the top contributing factors. Quantify each factor\'s impact.',
  },
  {
    name: 'actions-analyzer',
    model: 'Haiku',
    turns: 5,
    icon: '📋',
    desc: 'Recommends actions based on analysis results. Generates stakeholder-specific action items with priority and expected impact.',
    tools: ['synthesize'],
    promptSnippet: 'Based on the analysis, recommend specific actions for the stakeholder. Include priority, expected impact, and timeline.',
  },
  {
    name: 'web-researcher',
    model: 'Haiku',
    turns: 10,
    icon: '🌐',
    desc: 'Fetches external context via WebSearch and WebFetch. Finds industry benchmarks, news, and domain knowledge to enrich analysis.',
    tools: ['WebSearch', 'WebFetch'],
    promptSnippet: 'Research external context relevant to the query. Find industry benchmarks, news, and domain knowledge to enrich the analysis.',
  },
  {
    name: 'biz-context',
    model: 'Haiku',
    turns: 10,
    icon: '🏢',
    desc: 'Retrieves internal business context from vertical catalogs and knowledge base. Provides domain-specific framing for analysis.',
    tools: ['vertical-context'],
    promptSnippet: 'Retrieve relevant business context for the query domain. Include partial-period caveats, entity context, and vertical-specific knowledge.',
  },
  {
    name: 'viz-agent',
    model: 'Haiku',
    turns: 10,
    icon: '📊',
    desc: 'Generates ECharts visualization specifications. Selects the optimal chart type and configures axes, colors, and legends for the data.',
    tools: ['visualization'],
    promptSnippet: 'Generate an ECharts visualization spec for the analysis data. Select the best chart type, configure axes, colors, and make it presentation-ready.',
  },
  {
    name: 'dimension-id',
    model: 'Haiku',
    turns: 10,
    icon: '🧩',
    desc: 'Identifies which dimensions to slice data by. Resolves ambiguous dimension references and maps to canonical values.',
    tools: ['dimension-search', 'hospital-lookup'],
    promptSnippet: 'Identify the dimensions the user wants to slice by. Resolve ambiguous references to canonical dimension values.',
  },
]

const details = [
  {
    icon: '⚙',
    iconBg: 'var(--accent-light)',
    iconColor: 'var(--accent)',
    title: 'ClaudeAgentOptions',
    meta: 'SDK Configuration',
    items: [
      '9 AgentDefinition subagents with scoped tools',
      'HookMatcher for 4 lifecycle events',
      'Session resume via sdk_session_id',
      'Per-model token tracking (input, output, cache_read, cache_creation)',
      'Environment isolation to prevent credential leakage',
    ],
  },
  {
    icon: '⊞',
    iconBg: 'var(--purple-light)',
    iconColor: 'var(--purple)',
    title: 'Progressive Disclosure',
    meta: 'Prompt Architecture',
    items: [
      'Thin router prompt: ~350 tokens always-on',
      'Full playbook: ~15k tokens loaded on demand',
      'System prompt to file for 32KB CLI limit',
      'Sonnet for orchestrator, Haiku for subagents',
      'Tool call budgets and repetition limits',
    ],
  },
  {
    icon: '📊',
    iconBg: 'var(--amber-light)',
    iconColor: 'var(--amber)',
    title: 'Observability',
    meta: 'Langfuse Integration',
    items: [
      'Post-session batch upload from tool_calls.jsonl',
      'Trace → Span → Generation → Event hierarchy',
      'Per-model cost estimation with Anthropic pricing',
      'Ops dashboards: AI output vs human comparison',
      'Multi-dimensional scoring (structure, semantic, text diff)',
    ],
  },
]

const infraNodes = [
  { name: 'Claude Sonnet', color: 'var(--pink)', bg: 'var(--pink-light)', icon: '🤖' },
  { name: 'Claude Haiku', color: 'var(--pink)', bg: 'var(--pink-light)', icon: '⚡' },
  { name: 'PostgreSQL', color: 'var(--amber)', bg: 'var(--amber-light)', icon: '🗄' },
  { name: 'Redis', color: 'var(--amber)', bg: 'var(--amber-light)', icon: '⚙' },
  { name: 'Langfuse', color: 'var(--amber)', bg: 'var(--amber-light)', icon: '📈' },
]

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06 },
  },
}

const nodeVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
}

function ConnectorLines({ isInView }) {
  return (
    <svg
      className="arch-connector-svg"
      viewBox="0 0 1000 60"
      preserveAspectRatio="none"
      style={{
        position: 'absolute',
        width: '100%',
        height: '60px',
        pointerEvents: 'none',
        overflow: 'visible',
      }}
    >
      <motion.path
        d="M500,0 C500,30 500,30 500,60"
        stroke="var(--accent)"
        strokeWidth="1.5"
        fill="none"
        strokeDasharray="6 4"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={isInView ? { pathLength: 1, opacity: 0.5 } : {}}
        transition={{ duration: 0.8, delay: 0.2 }}
      />
      {isInView && (
        <motion.circle
          r="3"
          fill="var(--accent)"
          initial={{ cx: 500, cy: 0, opacity: 0 }}
          animate={{ cy: [0, 60], opacity: [0, 0.8, 0.8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
        />
      )}
    </svg>
  )
}

function VerticalConnector({ isInView, delay = 0 }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', position: 'relative', height: 40 }}>
      <svg width="20" height="40" style={{ overflow: 'visible' }}>
        <motion.line
          x1="10" y1="0" x2="10" y2="40"
          stroke="var(--accent)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.4 } : {}}
          transition={{ duration: 0.5, delay }}
        />
        <motion.polygon
          points="6,36 10,44 14,36"
          fill="var(--accent)"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 0.6 } : {}}
          transition={{ duration: 0.3, delay: delay + 0.4 }}
        />
        {isInView && (
          <motion.circle
            r="2.5"
            fill="var(--accent)"
            initial={{ cx: 10, cy: 0, opacity: 0 }}
            animate={{ cy: [0, 40], opacity: [0, 0.9, 0.9, 0] }}
            transition={{ duration: 1.2, delay: delay + 0.5, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
          />
        )}
      </svg>
    </div>
  )
}

function FanConnector({ isInView }) {
  return (
    <div style={{ position: 'relative', height: 50, margin: '0 auto', maxWidth: 800 }}>
      <svg width="100%" height="50" viewBox="0 0 800 50" preserveAspectRatio="xMidYMid meet" style={{ overflow: 'visible' }}>
        {/* Left branch */}
        <motion.path
          d="M400,0 C400,25 100,25 100,50"
          stroke="var(--blue)"
          strokeWidth="1.2"
          fill="none"
          strokeDasharray="4 3"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.4 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
        />
        {/* Center branch */}
        <motion.path
          d="M400,0 C400,25 400,25 400,50"
          stroke="var(--accent)"
          strokeWidth="1.5"
          fill="none"
          strokeDasharray="4 3"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.5 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
        />
        {/* Right branch */}
        <motion.path
          d="M400,0 C400,25 700,25 700,50"
          stroke="var(--blue)"
          strokeWidth="1.2"
          fill="none"
          strokeDasharray="4 3"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.4 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
        />
        {/* Route labels */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 0.5 }}
        >
          <rect x="190" y="16" width="60" height="18" rx="9" fill="var(--blue-light)" stroke="var(--blue)" strokeWidth="0.8" />
          <text x="220" y="29" textAnchor="middle" fill="var(--blue)" fontSize="9" fontWeight="600" fontFamily="var(--font-mono)">SIMPLE</text>

          <rect x="358" y="16" width="84" height="18" rx="9" fill="var(--accent-light)" stroke="var(--accent)" strokeWidth="0.8" />
          <text x="400" y="29" textAnchor="middle" fill="var(--accent)" fontSize="9" fontWeight="600" fontFamily="var(--font-mono)">COMPLEX</text>

          <rect x="640" y="16" width="50" height="18" rx="9" fill="var(--blue-light)" stroke="var(--blue)" strokeWidth="0.8" />
          <text x="665" y="29" textAnchor="middle" fill="var(--blue)" fontSize="9" fontWeight="600" fontFamily="var(--font-mono)">INFO</text>
        </motion.g>

        {/* Animated dots on paths */}
        {isInView && (
          <>
            <motion.circle r="2.5" fill="var(--accent)"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.8, 0.8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
            >
              <animateMotion dur="1.5s" repeatCount="indefinite" begin="0.5s">
                <mpath href="#center-path" />
              </animateMotion>
            </motion.circle>
          </>
        )}
      </svg>
    </div>
  )
}

export default function AgentArchitecture() {
  const [selected, setSelected] = useState(null)
  const flowRef = useRef(null)
  const isInView = useInView(flowRef, { once: false, margin: '-80px' })

  return (
    <section className="section" id="agents">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-label">Claude Agent SDK</div>
          <h2 className="section-title">Multi-Agent Orchestration</h2>
          <p className="section-desc">
            Designed and built a two-tier agentic architecture using the Claude Agent SDK — a thin router
            that classifies intent and progressively discloses the full playbook, coordinating 9 specialized
            subagents with scoped tools, turn budgets, and hook-based governance.
            <span style={{ color: 'var(--accent)', fontSize: 12, marginLeft: 8, fontWeight: 500 }}>Click any node for details →</span>
          </p>
        </motion.div>

        {/* Legend */}
        <div className="legend" style={{ marginBottom: 16 }}>
          <div className="legend-item"><div className="legend-dot" style={{ background: '#2d6a4f' }} /> Orchestrator</div>
          <div className="legend-item"><div className="legend-dot" style={{ background: '#5b21b6' }} /> Subagent</div>
          <div className="legend-item"><div className="legend-dot" style={{ background: '#0369a1' }} /> MCP Server</div>
          <div className="legend-item"><div className="legend-dot" style={{ background: '#b45309' }} /> Data Store</div>
          <div className="legend-item"><div className="legend-dot" style={{ background: '#be185d' }} /> LLM</div>
        </div>

        {/* Node-based flow diagram */}
        <motion.div
          className="arch-flow"
          ref={flowRef}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
        >
          {/* Row 1: User Query */}
          <motion.div className="arch-row arch-row-center" variants={nodeVariants}>
            <div className="arch-node arch-node-query">
              <span className="arch-query-pulse" />
              <span className="arch-query-text">User Query</span>
            </div>
          </motion.div>

          <VerticalConnector isInView={isInView} delay={0.1} />

          {/* Row 2: Thin Router */}
          <motion.div className="arch-row arch-row-center" variants={nodeVariants}>
            <div className="arch-node arch-node-orchestrator arch-node-router">
              <div className="arch-node-topbar" style={{ background: 'var(--accent)' }} />
              <div className="arch-node-body">
                <div className="arch-node-icon-circle" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>🧭</div>
                <div>
                  <div className="arch-node-title">THIN ROUTER</div>
                  <div className="arch-node-meta">~350 tokens · classify intent</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Fan out connector */}
          <FanConnector isInView={isInView} />

          {/* Row 3: Three route branches */}
          <motion.div className="arch-row arch-row-routes" variants={containerVariants}>
            {/* Simple */}
            <motion.div variants={nodeVariants}>
              <div className="arch-node arch-node-mcp">
                <div className="arch-node-topbar" style={{ background: 'var(--blue)' }} />
                <div className="arch-node-body">
                  <div className="arch-node-icon-circle" style={{ background: 'var(--blue-light)', color: 'var(--blue)' }}>⚡</div>
                  <div>
                    <div className="arch-node-title">fast-lookup</div>
                    <div className="arch-node-meta">Single-call pipeline</div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Complex — Orchestrator (larger) */}
            <motion.div variants={nodeVariants}>
              <div className="arch-node arch-node-orchestrator arch-node-primary">
                <div className="arch-node-topbar" style={{ background: 'var(--accent)' }} />
                <div className="arch-node-body">
                  <div className="arch-node-icon-circle" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>🧠</div>
                  <div>
                    <div className="arch-node-title">ORCHESTRATOR</div>
                    <div className="arch-node-meta">Sonnet · 40 turns · ~25 tools</div>
                    <div className="arch-node-pill" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>hooks enabled</div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Info */}
            <motion.div variants={nodeVariants}>
              <div className="arch-node arch-node-mcp">
                <div className="arch-node-topbar" style={{ background: 'var(--blue)' }} />
                <div className="arch-node-body">
                  <div className="arch-node-icon-circle" style={{ background: 'var(--blue-light)', color: 'var(--blue)' }}>📖</div>
                  <div>
                    <div className="arch-node-title">metadata</div>
                    <div className="arch-node-meta">Catalog answers</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          <VerticalConnector isInView={isInView} delay={0.4} />

          {/* Row 4: Orchestrator boundary wrapping subagents */}
          <motion.div
            className="arch-orchestrator-boundary"
            variants={nodeVariants}
          >
            <div className="arch-boundary-label">
              <span className="arch-boundary-icon">🧠</span>
              <span>ORCHESTRATOR SCOPE</span>
              <span className="arch-boundary-meta">Sonnet · 40 turns · 9 subagents · hook governance</span>
            </div>
            <motion.div className="arch-subagent-grid" variants={containerVariants}>
              {subagents.map((sa) => (
                <motion.div
                  key={sa.name}
                  className="arch-node arch-node-subagent"
                  variants={nodeVariants}
                  onClick={() => setSelected(sa)}
                  whileHover={{ y: -3, transition: { duration: 0.15 } }}
                >
                  <div className="arch-node-topbar" style={{ background: 'var(--purple)' }} />
                  <div className="arch-node-body">
                    <div className="arch-node-icon-circle" style={{ background: 'var(--purple-light)', color: 'var(--purple)' }}>
                      {sa.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="arch-node-title">{sa.name}</div>
                      <div className="arch-node-badges">
                        <span
                          className="arch-node-pill"
                          style={{
                            background: sa.model === 'Sonnet' ? 'var(--accent-light)' : 'var(--purple-light)',
                            color: sa.model === 'Sonnet' ? 'var(--accent)' : 'var(--purple)',
                          }}
                        >
                          {sa.model}
                        </span>
                        <span className="arch-node-turns">{sa.turns}t</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          <VerticalConnector isInView={isInView} delay={0.6} />

          {/* Row 5: Hook Governance bar */}
          <motion.div className="arch-row arch-row-center" variants={nodeVariants}>
            <div className="arch-hook-bar">
              <span className="arch-hook-label">HOOK GOVERNANCE</span>
              <div className="arch-hook-items">
                <span className="arch-hook-item">PreToolUse</span>
                <span className="arch-hook-sep">·</span>
                <span className="arch-hook-item">PostToolUse</span>
                <span className="arch-hook-sep">·</span>
                <span className="arch-hook-item">SubagentStart</span>
                <span className="arch-hook-sep">·</span>
                <span className="arch-hook-item">SubagentStop</span>
                <span className="arch-hook-sep">·</span>
                <span className="arch-hook-item">Tool Budgets</span>
                <span className="arch-hook-sep">·</span>
                <span className="arch-hook-item">Cancel</span>
              </div>
            </div>
          </motion.div>

          <VerticalConnector isInView={isInView} delay={0.8} />

          {/* Row 6: Infrastructure */}
          <motion.div className="arch-infra-row" variants={containerVariants}>
            {infraNodes.map((node) => (
              <motion.div key={node.name} className="arch-infra-node" variants={nodeVariants}>
                <div className="arch-node-icon-circle arch-infra-icon" style={{ background: node.bg, color: node.color }}>
                  {node.icon}
                </div>
                <span className="arch-infra-label">{node.name}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Detail Cards */}
        <div className="card-grid" style={{ marginTop: 40 }}>
          {details.map((d, i) => (
            <motion.div
              className="card"
              key={d.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div className="deploy-icon" style={{ background: d.iconBg, color: d.iconColor }}>{d.icon}</div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{d.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-ter)' }}>{d.meta}</div>
                </div>
              </div>
              <ul style={{ fontSize: 14, color: 'var(--text-sec)', lineHeight: 1.65 }}>
                {d.items.map((item) => (
                  <li key={item} style={{ position: 'relative', paddingLeft: 16, marginBottom: 5 }}>
                    <span style={{ position: 'absolute', left: 0, color: 'var(--accent)', fontSize: 12 }}>→</span>
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div className="modal-agent">
            <div className="modal-agent-header">
              <div className="modal-agent-badge" data-model={selected.model}>
                {selected.model}
              </div>
              <div>
                <h3 className="modal-agent-title">{selected.name}</h3>
                <span className="modal-agent-turns">{selected.turns} max turns</span>
              </div>
            </div>
            <p className="modal-agent-desc">{selected.desc}</p>
            <div className="modal-mcp-section">
              <h4>Scoped Tools</h4>
              <div className="modal-mcp-tools">
                {selected.tools.map((t) => (
                  <code key={t} className="modal-tool-tag">{t}</code>
                ))}
              </div>
            </div>
            <div className="modal-mcp-section">
              <h4>Prompt Pattern</h4>
              <div className="code-block" style={{ marginTop: 8 }}>
                <pre style={{ fontSize: 12 }}><span className="str">"{selected.promptSnippet}"</span></pre>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
