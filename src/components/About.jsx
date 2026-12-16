import { motion } from 'framer-motion'

const techStack = [
  'Claude Agent SDK', 'Anthropic API', 'FastMCP', 'Google ADK',
  'Python', 'FastAPI', 'TypeScript', 'Angular', 'React',
  'Flutter', 'LlamaIndex', 'pgvector', 'PostgreSQL', 'Redis',
  'Elasticsearch', 'Docker', 'Kubernetes', 'Azure', 'Langfuse',
  'GitHub Actions',
]

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
}

export default function About() {
  return (
    <section className="section section-alt" id="about">
      <div className="container">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-label">About</div>
          <h2 className="section-title">What I Do</h2>
          <p className="section-desc">
            AI Engineer with 3+ years of production experience at Medha Analytics AI (NH),
            building agentic AI and RAG systems for one of India's largest healthcare networks.
            I work full-stack — Angular, React, and Flutter on the front end, Python/FastAPI
            on the back end — with LLM observability through Langfuse and deployments on
            Azure Kubernetes Service. I use AI-assisted development (Claude Code, Copilot)
            as a core workflow.
          </p>
          <div className="about-badges">
            {techStack.map((t) => (
              <span className="about-badge" key={t}>
                <span className="about-badge-icon" />
                {t}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
