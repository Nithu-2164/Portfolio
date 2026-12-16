import './App.css'
import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import AgentArchitecture from './components/AgentArchitecture'
import McpServers from './components/McpServers'
import RagPipeline from './components/RagPipeline'
import Projects from './components/Projects'
import CodePatterns from './components/CodePatterns'
import Deployment from './components/Deployment'
import Security from './components/Security'
import Contact from './components/Contact'

function App() {
  return (
    <>
      <Nav />
      <Hero />
      <About />
      <AgentArchitecture />
      <McpServers />
      <RagPipeline />
      <Projects />
      <CodePatterns />
      <Deployment />
      <Security />
      <Contact />
      <footer className="footer">
        Nithish Kumar — AI Engineer Portfolio · 2026
      </footer>
    </>
  )
}

export default App
