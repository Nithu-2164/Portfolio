import { motion } from 'framer-motion'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
}

const providers = [
  {
    icon: '☁',
    iconBg: 'var(--amber-light)',
    iconColor: 'var(--amber)',
    title: 'Amazon Bedrock',
    meta: 'Clinical Documentation',
    desc: 'Claude Sonnet + Vision via aioboto3 bedrock-runtime client. Proper Anthropic Messages API payloads with anthropic_version: bedrock-2023-05-31. Multimodal vision requests for medical scan analysis.',
  },
  {
    icon: '⬡',
    iconBg: 'var(--blue-light)',
    iconColor: 'var(--blue)',
    title: 'Azure AI Foundry',
    meta: 'Agent Builder Platform',
    desc: 'AnthropicFoundry client with messages.stream() and messages.create(). Tool use with JSON Schema input definitions. Token tracking including cache_read and cache_creation metrics.',
  },
  {
    icon: '◈',
    iconBg: 'var(--purple-light)',
    iconColor: 'var(--purple)',
    title: 'Databricks AI Gateway',
    meta: 'Analytics Platform',
    desc: 'Claude Agent SDK routed through Databricks Unity AI Gateway. Custom headers for coding agent mode. Sonnet for orchestration, Haiku for subagents — per-model cost tracking.',
  },
]

export default function Deployment() {
  return (
    <section className="section section-alt" id="deploy">
      <div className="container">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-label">Claude Deployment</div>
          <h2 className="section-title">Multi-Provider Architecture</h2>
          <p className="section-desc">
            Claude deployed across three provider paths in production —
            Amazon Bedrock, Azure AI Foundry, and Databricks AI Gateway.
          </p>
        </motion.div>

        <div className="card-grid">
          {providers.map((p, i) => (
            <motion.div
              className="card"
              key={p.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div className="deploy-icon" style={{ background: p.iconBg, color: p.iconColor }}>{p.icon}</div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{p.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-ter)' }}>{p.meta}</div>
                </div>
              </div>
              <p style={{ fontSize: 14, color: 'var(--text-sec)', lineHeight: 1.65 }}>{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
