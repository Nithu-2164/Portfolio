import { motion } from 'framer-motion'
import { FiMail, FiPhone, FiMapPin, FiGithub } from 'react-icons/fi'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
}

const contacts = [
  { icon: <FiMail />, text: 'cherrynithu1141@gmail.com', href: 'mailto:cherrynithu1141@gmail.com' },
  { icon: <FiPhone />, text: '+91 9080111096', href: 'tel:+919080111096' },
  { icon: <FiMapPin />, text: 'Bangalore, India' },
  { icon: <FiGithub />, text: 'Nithu-2164', href: 'https://github.com/Nithu-2164' },
]

export default function Contact() {
  return (
    <section className="section section-alt" id="contact">
      <div className="container">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-label">Get in Touch</div>
          <h2 className="section-title">Contact</h2>
          <p className="section-desc" style={{ marginBottom: 24 }}>
            Open to opportunities in AI Engineering, Full-Stack, and Agentic AI roles.
          </p>
        </motion.div>

        <motion.div
          className="contact-grid"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {contacts.map((c) => {
            const Tag = c.href ? 'a' : 'span'
            const extra = c.href ? { href: c.href, target: c.href.startsWith('http') ? '_blank' : undefined, rel: 'noopener' } : {}
            return (
              <Tag className="contact-item" key={c.text} {...extra}>
                <span className="contact-icon">{c.icon}</span>
                {c.text}
              </Tag>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
