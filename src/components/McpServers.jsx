import { useState } from 'react'
import { motion } from 'framer-motion'
import Modal from './Modal'

const categories = {
  'Data & Search': { color: '#5b21b6', icon: '🔍' },
  'Pipeline': { color: '#0369a1', icon: '⚙' },
  'Analysis': { color: '#2d6a4f', icon: '📊' },
  'Execution': { color: '#be185d', icon: '⚡' },
  'Control': { color: '#dc2626', icon: '🛡' },
}

const servers = [
  {
    name: 'metric-search', category: 'Data & Search', emoji: '🎯',
    desc: 'Catalog search + LLM reranker',
    detail: 'Searches a 500+ metric catalog by natural-language query. First scores candidates in-memory against a static dump, then runs an LLM reranker on the top 20 for precision.',
    tools: ['search_metrics(query, cube?, limit)', 'get_metric_dimensions(metric_id)'],
    connects: 'Used by metric-extractor subagent for NL-to-metric resolution',
  },
  {
    name: 'dimension-search', category: 'Data & Search', emoji: '🧩',
    desc: 'Fuzzy dimension value lookup',
    detail: 'Searches Elasticsearch for dimension values matching user queries. Maps natural language like "cardiology" to the correct department dimension value.',
    tools: ['search_dimensions(query, dimension_type?)'],
    connects: 'Used by metric-extractor and dimension-identifier subagents',
  },
  {
    name: 'hospital-lookup', category: 'Data & Search', emoji: '🏥',
    desc: 'Entity identity catalog',
    detail: 'Maps hospital names, aliases, and codes to canonical identifiers across a multi-facility healthcare network. Handles ambiguous references.',
    tools: ['lookup_hospital(query)', 'list_facilities(region?)'],
    connects: 'Used by dimension-identifier for entity resolution in queries',
  },
  {
    name: 'query-commands', category: 'Pipeline', emoji: '🔧',
    desc: 'Pipeline builder (fetch, merge, pivot)',
    detail: 'Pipeline builder for data retrieval. Composable commands that build a declarative pipeline the execution engine runs against Databricks/Druid/Trino.',
    tools: ['cmd_fetch', 'cmd_merge', 'cmd_calculated_field', 'cmd_topn', 'cmd_sort', 'cmd_pivot'],
    connects: 'Used by data-analyzer to construct and execute analytical queries',
  },
  {
    name: 'fast-lookup', category: 'Pipeline', emoji: '⚡',
    desc: 'Single-call data retrieval',
    detail: 'Single-call pipeline for simple queries. Resolves metric → searches dimensions → builds pipeline → executes → generates insights + visualization all in one call.',
    tools: ['lookup(query, context)'],
    connects: 'Router dispatches SIMPLE queries directly here, bypassing subagents',
  },
  {
    name: 'analysis-engine', category: 'Analysis', emoji: '🔬',
    desc: 'Parallel analytical pipeline',
    detail: 'Full parallel analytical pipeline. Resolves metric → plans independent slices → fetches in parallel (bounded semaphore) → deterministic compute or LLM analysis per slice → cross-slice synthesis + chart generation.',
    tools: ['run_analysis_engine(metric, filters, context)'],
    connects: 'Orchestrator dispatches complex queries here for end-to-end analysis',
  },
  {
    name: 'compute-analysis', category: 'Analysis', emoji: '📐',
    desc: 'Deterministic stats ops',
    detail: 'Registry of deterministic scipy/sklearn/statsmodels operations: correlation, regression, clustering, forecast, hypothesis tests, anomaly detection. LLM routes to the right operation — never writes code.',
    tools: ['compute(operation, data, params)'],
    connects: 'Data-analyzer uses this for safe, deterministic statistical operations',
  },
  {
    name: 'run-analysis', category: 'Analysis', emoji: '🔄',
    desc: 'Parallel insights generation',
    detail: 'Runs insights-analyzer, root-cause-analyzer, and actions-analyzer concurrently on the same data slice. Parallelizes the three analysis dimensions.',
    tools: ['run_parallel_analysis(data_slice, context)'],
    connects: 'Analysis engine dispatches here after data fetching completes',
  },
  {
    name: 'visualization', category: 'Analysis', emoji: '📈',
    desc: 'ECharts pattern catalog',
    detail: 'Maps data shapes to chart types (bar, line, area, pie, scatter, heatmap). Generates ECharts option specs from analyzed data for frontend rendering.',
    tools: ['get_chart_patterns(data_shape)', 'generate_chart_spec(data, chart_type)'],
    connects: 'Used by visualization-agent to produce chart configs',
  },
  {
    name: 'code-interpreter', category: 'Execution', emoji: '💻',
    desc: 'Sandboxed Python execution',
    detail: 'Sandboxed Python execution via Azure OpenAI Assistants API and Kata VM isolated containers. Uploads CSV/XLSX files, executes LLM-generated code, provides schema inspection, data sampling, PDF extraction, and interactive prompts. 300s execution timeout.',
    tools: ['run_code(task, files[])', 'download_file(path)', 'get_schema', 'sample_data', 'extract_pdf_page', 'progress', 'ask_user', 'ask_llm'],
    connects: 'Used by data-analyzer for custom computations and agent sandbox testing',
  },
  {
    name: 'synthesize', category: 'Execution', emoji: '✍️',
    desc: 'Answer synthesis from data',
    detail: 'Takes structured analysis results and generates a natural-language narrative with key findings, comparisons, and recommendations tailored to the user\'s question.',
    tools: ['synthesize(analysis_results, question, context)'],
    connects: 'Called after analysis to produce the final human-readable response',
  },
  {
    name: 'route', category: 'Control', emoji: '🚦',
    desc: 'Question classification router',
    detail: 'Classifies user intent as out_of_scope / informational / simple / complex. Drives the progressive disclosure architecture — only the relevant prompt guidance gets loaded.',
    tools: ['datachat_route(query, context)'],
    connects: 'First tool the orchestrator calls; determines the entire execution path',
  },
  {
    name: 'confirmation', category: 'Control', emoji: '✋',
    desc: 'Human-in-the-loop gate',
    detail: 'Blocks agent execution and waits for user approval via WebSocket before proceeding with sensitive operations. Essential for human-in-the-loop agent safety.',
    tools: ['request_confirmation(message, options[])'],
    connects: 'Any subagent can invoke this to pause and ask the user',
  },
  {
    name: 'response-canvas', category: 'Pipeline', emoji: '🖼️',
    desc: 'Structured output sections',
    detail: 'Structured output manager. Agents write to named sections (add/update/delete) and emit the final composed response. Keeps output organized across multi-step analysis.',
    tools: ['canvas_read()', 'canvas_add(section, content)', 'canvas_update(section, content)', 'canvas_delete(section)', 'canvas_emit()'],
    connects: 'All subagents write findings here; orchestrator emits final response',
  },
  {
    name: 'task-driver', category: 'Control', emoji: '📋',
    desc: 'Task decomposition driver',
    detail: 'Breaks complex multi-part questions into independent subtasks, dispatches them to the right subagents, and merges the results into a coherent response.',
    tools: ['decompose_and_run(complex_query, context)'],
    connects: 'Orchestrator uses this for multi-faceted questions needing parallel work',
  },
  {
    name: 'vertical-context', category: 'Data & Search', emoji: '📚',
    desc: 'Business context retrieval',
    detail: 'Fetches domain-specific business context from 11 vertical markdown files covering finance, clinical, HR, operations, marketing, supply chain, and more.',
    tools: ['fetch_context(vertical, entity?, question?)'],
    connects: 'Business-context-fetcher subagent retrieves domain knowledge here',
  },
  {
    name: 'copilot-tools', category: 'Execution', emoji: '🤖',
    desc: 'Agent definition builder',
    detail: 'Agent definition builder for the AI Force platform. Guides users through a 7-field conversational interview to define AI agents with definitions persisted in real time.',
    tools: ['update_definition_field', 'update_diagram_nodes', 'mark_definition_complete', 'set_agent_domain', 'set_reference_files', 'run_python', 'web_search'],
    connects: 'Powers the co-pilot conversation in the agent builder UI',
  },
]

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
}

const cardVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: 'easeOut' } },
}

export default function McpServers() {
  const [selected, setSelected] = useState(null)
  const [activeCategory, setActiveCategory] = useState(null)

  const filtered = activeCategory
    ? servers.filter((s) => s.category === activeCategory)
    : servers

  return (
    <section className="section section-alt" id="mcp">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-label">Model Context Protocol</div>
          <h2 className="section-title">20+ Custom MCP Servers</h2>
          <p className="section-desc">
            Built in-process MCP servers using FastMCP and create_sdk_mcp_server(), running via
            McpSdkServerConfig to share threading.local() context. Each server exposes scoped tools
            with JSON Schema input definitions.
          </p>
        </motion.div>

        {/* Category filter pills */}
        <div className="mcp-filters">
          <button
            className={`mcp-filter-pill ${!activeCategory ? 'active' : ''}`}
            onClick={() => setActiveCategory(null)}
          >
            All <span className="mcp-filter-count">{servers.length}</span>
          </button>
          {Object.entries(categories).map(([cat, { color, icon }]) => {
            const count = servers.filter((s) => s.category === cat).length
            return (
              <button
                key={cat}
                className={`mcp-filter-pill ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                style={{ '--pill-color': color }}
              >
                <span className="mcp-filter-icon">{icon}</span>
                {cat}
                <span className="mcp-filter-count">{count}</span>
              </button>
            )
          })}
        </div>

        {/* Server cards */}
        <motion.div
          className="mcp-card-grid"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          key={activeCategory || 'all'}
        >
          {filtered.map((s) => {
            const cat = categories[s.category]
            return (
              <motion.div
                className="mcp-card"
                key={s.name}
                variants={cardVariants}
                onClick={() => setSelected(s)}
                whileHover={{ y: -4, transition: { duration: 0.15 } }}
                style={{ '--card-accent': cat.color }}
              >
                <div className="mcp-card-topbar" style={{ background: cat.color }} />
                <div className="mcp-card-content">
                  <div className="mcp-card-header">
                    <div className="mcp-card-emoji">{s.emoji}</div>
                    <div className="mcp-card-category" style={{ color: cat.color }}>{s.category}</div>
                  </div>
                  <div className="mcp-card-name">{s.name}</div>
                  <div className="mcp-card-desc">{s.desc}</div>
                  <div className="mcp-card-tools-count">
                    <span className="mcp-card-tools-icon">⊞</span>
                    {s.tools.length} tool{s.tools.length > 1 ? 's' : ''}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div className="modal-mcp">
            <div className="modal-mcp-header" style={{ gap: 12 }}>
              <div className="mcp-card-emoji" style={{ fontSize: 28 }}>{selected.emoji}</div>
              <div>
                <h3 className="modal-mcp-title">{selected.name}</h3>
                <div style={{ fontSize: 12, color: categories[selected.category]?.color, fontWeight: 600 }}>
                  {selected.category}
                </div>
              </div>
            </div>
            <p className="modal-mcp-desc">{selected.detail}</p>
            <div className="modal-mcp-section">
              <h4>Exposed Tools</h4>
              <div className="modal-mcp-tools">
                {selected.tools.map((t) => (
                  <code key={t} className="modal-tool-tag">{t}</code>
                ))}
              </div>
            </div>
            <div className="modal-mcp-section">
              <h4>Pipeline Connection</h4>
              <p className="modal-mcp-connects">{selected.connects}</p>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
