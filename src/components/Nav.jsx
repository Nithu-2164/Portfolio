import { useState, useEffect } from 'react'
import { motion, useScroll } from 'framer-motion'

export default function Nav() {
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return false
  })

  const { scrollYProgress } = useScroll()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <nav className="nav">
      <motion.div
        className="scroll-progress"
        style={{ scaleX: scrollYProgress }}
      />
      <div className="container">
        <a className="nav-logo" href="#">N<span>K</span></a>
        <div className="nav-links">
          <a href="#agents">Agents</a>
          <a href="#mcp">MCP</a>
          <a href="#rag">RAG</a>
          <a href="#projects">Projects</a>
          <a href="#code">Code</a>
          <a href="#contact">Contact</a>
          <button className="theme-btn" onClick={() => setDark(!dark)} title="Toggle theme">
            {dark ? '☀' : '◑'}
          </button>
        </div>
      </div>
    </nav>
  )
}
