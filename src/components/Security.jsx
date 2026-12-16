import { useState } from 'react'
import { motion } from 'framer-motion'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
}

const items = [
  {
    title: 'Kata VM Sandbox Isolation',
    body: 'Agent code executes inside hardware-isolated Kata VMs (runtimeClassName: kata-vm-isolation), not just containers. Each sandbox pod: 2 CPU, 3Gi memory, read-only PVC for data, writable 2Gi emptyDir. Warm pool of 2 pre-created pods for instant claims. 15-min idle timeout, 2-hour max lifetime. Spot eviction detection and automatic replacement.',
  },
  {
    title: 'Tool Access Control',
    body: 'Explicit disallowed_tools lists block file system and web access. Subagent-scoped tool visibility via PreToolUse hooks. Tool call budgets and identical-argument repetition limits prevent agent loops. Human-in-the-loop confirmation gates for sensitive operations. Environment isolation prevents credential leakage between processes.',
  },
  {
    title: 'Script Validation Pipeline',
    body: 'Every LLM-compiled script passes through validate_script() — AST-based static analysis checking for syntax errors, undefined names, missing file reads/writes, and truncation detection. Package whitelist restricts pip installs in sandbox. LLM-as-judge drift detection audits business logic against agent definition.',
  },
  {
    title: 'Secrets & Authentication',
    body: 'All API keys stored in Azure Key Vault via KeyVaultConfigManager singleton with environment-specific config merging. Azure AD JWT authentication with RBAC (SUPERADMIN/ADMIN levels). Per-dashboard tile-level access control. medha-one-access library with Redis-cached ACL and event-based invalidation.',
  },
]

function AccordionItem({ item, index }) {
  const [open, setOpen] = useState(false)

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.3, delay: index * 0.08 }}
    >
      <div className={`accordion-header ${open ? 'open' : ''}`} onClick={() => setOpen(!open)}>
        <h4>{item.title}</h4>
        <span className="accordion-arrow">▶</span>
      </div>
      {open && (
        <div className="accordion-body" style={{ maxHeight: open ? 300 : 0, opacity: open ? 1 : 0 }}>
          <div className="accordion-body-inner">{item.body}</div>
        </div>
      )}
    </motion.div>
  )
}

export default function Security() {
  return (
    <section className="section" id="security">
      <div className="container">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-label">Governance & Security</div>
          <h2 className="section-title">Agent Safety Patterns</h2>
          <p className="section-desc">
            Production-grade security for agentic systems — from VM-level isolation
            to tool-level access control and static analysis gates.
          </p>
        </motion.div>

        {items.map((item, i) => (
          <AccordionItem key={item.title} item={item} index={i} />
        ))}
      </div>
    </section>
  )
}
