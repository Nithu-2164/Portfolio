import { useState, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import Modal from './Modal'

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
}

const nodeVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
}

const nodeDetails = {
  'User Query': {
    icon: '💬', color: 'var(--accent)',
    desc: 'Natural-language question from the user. Can be a simple KPI lookup or a complex multi-dimensional analytical question.',
    tech: ['Natural language input', 'Intent detection', 'Query classification'],
  },
  'Query Expansion': {
    icon: '🔀', color: 'var(--pink)',
    desc: 'LLM generates multiple query variants to improve recall. Expands medical abbreviations, adds synonyms, and reformulates the question from different angles.',
    tech: ['GPT-4o-mini', 'Healthcare domain synonyms', 'Medical abbreviation expansion'],
  },
  'Vector Search': {
    icon: '🔮', color: 'var(--purple)',
    desc: 'Cosine similarity search over HNSW-indexed embeddings in PostgreSQL pgvector. Fast approximate nearest-neighbor retrieval for semantic matching.',
    tech: ['pgvector extension', 'HNSW index', 'Cosine distance', 'ada-002 embeddings'],
  },
  'BM25 Retriever': {
    icon: '🔑', color: 'var(--amber)',
    desc: 'Traditional keyword-based retrieval using BM25 scoring from LlamaIndex. Catches exact term matches that semantic search might miss.',
    tech: ['LlamaIndex BM25Retriever', 'TF-IDF scoring', 'Exact term matching'],
  },
  'RRF Fusion': {
    icon: '🔗', color: 'var(--blue)',
    desc: 'Reciprocal Rank Fusion (k=60) merges results from vector and BM25 retrievers. Combines the strengths of both approaches without tuning per-retriever weights.',
    tech: ['k=60 constant', 'Rank-based merging', 'No weight tuning needed'],
  },
  'LLM Reranker': {
    icon: '🏆', color: 'var(--pink)',
    desc: 'LLM-based reranking scores all fused documents against the original query in a single API call. Filters out false positives and re-orders by true relevance.',
    tech: ['GPT-4o-mini', 'Single-call scoring', 'Relevance filtering'],
  },
  'Documents': {
    icon: '📄', color: 'var(--amber)',
    desc: 'Source documents including PDFs, markdown files, dashboard descriptions, and knowledge base articles. Processed through the indexing pipeline.',
    tech: ['PDFs', 'Markdown files', 'Dashboard descriptions', 'Knowledge articles'],
  },
  'MarkdownNodeParser': {
    icon: '✂️', color: 'var(--accent)',
    desc: 'Heading-aware chunking from LlamaIndex. Splits documents at heading boundaries so each chunk is a self-contained section with its heading prepended.',
    tech: ['LlamaIndex parser', 'Heading-aware splits', 'Self-contained chunks'],
  },
  'SentenceSplitter': {
    icon: '📐', color: 'var(--accent)',
    desc: 'Size-bounded sub-chunking: 1024 tokens per chunk with 200-token overlap. Ensures chunks fit within embedding model context while preserving continuity.',
    tech: ['1024 token chunks', '200 token overlap', 'Context window aware'],
  },
  'Embedding': {
    icon: '🧬', color: 'var(--pink)',
    desc: 'Azure OpenAI text-embedding-ada-002 generates dense vector representations. Embeddings stored alongside chunks in PostgreSQL pgvector.',
    tech: ['text-embedding-ada-002', 'Azure OpenAI', '1536 dimensions'],
  },
  'pgvector Store': {
    icon: '🗄️', color: 'var(--purple)',
    desc: 'VectorStoreIndex backed by PostgreSQL pgvector extension. HNSW indexing for fast retrieval. Persistent storage with metadata filtering support.',
    tech: ['PostgreSQL pgvector', 'VectorStoreIndex', 'HNSW index', 'Metadata filters'],
  },
}

const contextLayers = [
  { label: 'Framing Context', icon: '🎯', desc: 'Question-level business context providing analytical framing and domain-specific caveats.' },
  { label: 'Entity Context', icon: '🏥', desc: 'Result-entity-specific context — discontinued units, known anomalies, and special considerations.' },
  { label: 'Vertical Catalogs', icon: '📚', desc: '11 domain-specific markdown files covering finance, clinical, HR, operations, marketing, supply chain, and more.', count: '11' },
  { label: 'Metric Catalog', icon: '📊', desc: 'Comprehensive metric catalog with dimension mappings across multiple data cubes.', count: '500+' },
  { label: 'Web Research', icon: '🌐', desc: 'Real-time web search for industry benchmarks, news, and external domain knowledge.' },
]

function FlowArrow({ isInView, delay = 0, direction = 'right' }) {
  const isVertical = direction === 'down'
  if (isVertical) {
    return (
      <div className="rag-arrow rag-arrow-down">
        <svg width="20" height="32" style={{ overflow: 'visible' }}>
          <motion.line
            x1="10" y1="0" x2="10" y2="28"
            stroke="var(--accent)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={isInView ? { pathLength: 1, opacity: 0.4 } : {}}
            transition={{ duration: 0.4, delay }}
          />
          <motion.polygon
            points="6,24 10,32 14,24"
            fill="var(--accent)"
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 0.6 } : {}}
            transition={{ duration: 0.3, delay: delay + 0.3 }}
          />
          {isInView && (
            <motion.circle
              r="2" fill="var(--accent)"
              initial={{ cx: 10, cy: 0, opacity: 0 }}
              animate={{ cy: [0, 28], opacity: [0, 0.8, 0.8, 0] }}
              transition={{ duration: 1, delay: delay + 0.5, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
            />
          )}
        </svg>
      </div>
    )
  }
  return (
    <div className="rag-arrow rag-arrow-right">
      <svg width="32" height="20" style={{ overflow: 'visible' }}>
        <motion.line
          x1="0" y1="10" x2="28" y2="10"
          stroke="var(--accent)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.4 } : {}}
          transition={{ duration: 0.4, delay }}
        />
        <motion.polygon
          points="24,6 32,10 24,14"
          fill="var(--accent)"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 0.6 } : {}}
          transition={{ duration: 0.3, delay: delay + 0.3 }}
        />
        {isInView && (
          <motion.circle
            r="2" fill="var(--accent)"
            initial={{ cx: 0, cy: 10, opacity: 0 }}
            animate={{ cx: [0, 28], opacity: [0, 0.8, 0.8, 0] }}
            transition={{ duration: 1, delay: delay + 0.5, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
          />
        )}
      </svg>
    </div>
  )
}

function RagNode({ name, icon, color, subtitle, onClick, variants }) {
  return (
    <motion.div
      className="rag-flow-node"
      variants={variants}
      onClick={onClick}
      whileHover={{ y: -3, transition: { duration: 0.15 } }}
    >
      <div className="rag-flow-node-topbar" style={{ background: color }} />
      <div className="rag-flow-node-body">
        <div className="rag-flow-node-icon" style={{ background: `color-mix(in srgb, ${color} 15%, transparent)`, color }}>
          {icon}
        </div>
        <div>
          <div className="rag-flow-node-title">{name}</div>
          {subtitle && <div className="rag-flow-node-meta">{subtitle}</div>}
        </div>
      </div>
    </motion.div>
  )
}

function SplitConnector({ isInView }) {
  return (
    <div className="rag-split-connector">
      <svg width="400" height="40" viewBox="0 0 400 40">
        {/* From Query Expansion → left-down to Vector Search */}
        <motion.path
          d="M180,0 C180,22 140,22 140,40"
          stroke="var(--purple)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.5 } : {}}
          transition={{ duration: 0.5, delay: 0.2 }}
        />
        {/* From Query Expansion → right-down to BM25 */}
        <motion.path
          d="M180,0 C180,22 280,22 280,40"
          stroke="var(--amber)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.5 } : {}}
          transition={{ duration: 0.5, delay: 0.3 }}
        />
      </svg>
    </div>
  )
}

function MergeConnector({ isInView }) {
  return (
    <div className="rag-split-connector">
      <svg width="300" height="40" viewBox="0 0 300 40">
        {/* Left top (from Vector Search) → center bottom */}
        <motion.path
          d="M80,0 C80,20 150,20 150,40"
          stroke="var(--purple)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.5 } : {}}
          transition={{ duration: 0.5, delay: 0.2 }}
        />
        {/* Right top (from BM25) → center bottom */}
        <motion.path
          d="M220,0 C220,20 150,20 150,40"
          stroke="var(--amber)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.5 } : {}}
          transition={{ duration: 0.5, delay: 0.3 }}
        />
      </svg>
    </div>
  )
}

export default function RagPipeline() {
  const [selectedNode, setSelectedNode] = useState(null)
  const [selectedContext, setSelectedContext] = useState(null)
  const flowRef = useRef(null)
  const isInView = useInView(flowRef, { once: false, margin: '-80px' })

  const handleNodeClick = (name) => {
    if (nodeDetails[name]) {
      setSelectedNode({ name, ...nodeDetails[name] })
    }
  }

  return (
    <section className="section" id="rag">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-label">Retrieval-Augmented Generation</div>
          <h2 className="section-title">Hybrid RAG Architecture</h2>
          <p className="section-desc">
            Built production RAG systems combining vector search (pgvector) with BM25 keyword search,
            unified through Reciprocal Rank Fusion, with LLM-powered query expansion and reranking.
            <span style={{ color: 'var(--accent)', fontSize: 12, marginLeft: 8, fontWeight: 500 }}>Click any node for details →</span>
          </p>
        </motion.div>

        <div className="legend" style={{ marginBottom: 16 }}>
          <div className="legend-item"><div className="legend-dot" style={{ background: '#2d6a4f' }} /> Processing</div>
          <div className="legend-item"><div className="legend-dot" style={{ background: '#5b21b6' }} /> Vector</div>
          <div className="legend-item"><div className="legend-dot" style={{ background: '#b45309' }} /> Keyword</div>
          <div className="legend-item"><div className="legend-dot" style={{ background: '#0369a1' }} /> Fusion</div>
          <div className="legend-item"><div className="legend-dot" style={{ background: '#be185d' }} /> LLM</div>
        </div>

        <motion.div
          className="rag-flow"
          ref={flowRef}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
        >
          {/* ── RETRIEVAL PIPELINE ── */}
          <div className="rag-pipeline-boundary">
            <div className="rag-boundary-label">
              <span>🔍</span>
              <span>RETRIEVAL PIPELINE</span>
            </div>

            <div className="rag-horizontal-flow">
              {/* Col 1: User Query */}
              <div className="rag-hcol">
                <RagNode name="User Query" icon="💬" color="var(--accent)" subtitle="Natural language" onClick={() => handleNodeClick('User Query')} variants={nodeVariants} />
              </div>

              {/* Arrow → */}
              <div className="rag-hcol rag-hcol-arrow">
                <FlowArrow isInView={isInView} delay={0.1} />
              </div>

              {/* Col 2: Query Expansion */}
              <div className="rag-hcol">
                <RagNode name="Query Expansion" icon="🔀" color="var(--pink)" subtitle="LLM variants" onClick={() => handleNodeClick('Query Expansion')} variants={nodeVariants} />
              </div>

              {/* Col 3: Split — Vector Search (top) + BM25 (bottom) */}
              <div className="rag-hcol rag-hcol-split">
                <div className="rag-split-top">
                  <RagNode name="Vector Search" icon="🔮" color="var(--purple)" subtitle="pgvector · HNSW" onClick={() => handleNodeClick('Vector Search')} variants={nodeVariants} />
                </div>
                <div className="rag-split-bottom">
                  <RagNode name="BM25 Retriever" icon="🔑" color="var(--amber)" subtitle="Keyword matching" onClick={() => handleNodeClick('BM25 Retriever')} variants={nodeVariants} />
                </div>

                {/* SVG connectors: split from left edge, merge to right edge — not overlapping cards */}
                <svg className="rag-split-svg" viewBox="0 0 200 200" preserveAspectRatio="none">
                  {/* Split: left-center → top card left edge */}
                  <motion.path d="M0,100 C20,100 20,40 42,40" stroke="var(--purple)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"
                    initial={{ pathLength: 0, opacity: 0 }} animate={isInView ? { pathLength: 1, opacity: 0.5 } : {}} transition={{ duration: 0.4, delay: 0.2 }} />
                  {/* Split: left-center → bottom card left edge */}
                  <motion.path d="M0,100 C20,100 20,160 42,160" stroke="var(--amber)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"
                    initial={{ pathLength: 0, opacity: 0 }} animate={isInView ? { pathLength: 1, opacity: 0.5 } : {}} transition={{ duration: 0.4, delay: 0.3 }} />
                  {/* Merge: top card right edge → right-center */}
                  <motion.path d="M158,40 C180,40 180,100 200,100" stroke="var(--purple)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"
                    initial={{ pathLength: 0, opacity: 0 }} animate={isInView ? { pathLength: 1, opacity: 0.5 } : {}} transition={{ duration: 0.4, delay: 0.4 }} />
                  {/* Merge: bottom card right edge → right-center */}
                  <motion.path d="M158,160 C180,160 180,100 200,100" stroke="var(--amber)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"
                    initial={{ pathLength: 0, opacity: 0 }} animate={isInView ? { pathLength: 1, opacity: 0.5 } : {}} transition={{ duration: 0.4, delay: 0.5 }} />
                </svg>
              </div>

              {/* Col 4: RRF Fusion */}
              <div className="rag-hcol">
                <RagNode name="RRF Fusion" icon="🔗" color="var(--blue)" subtitle="k=60 · rank merge" onClick={() => handleNodeClick('RRF Fusion')} variants={nodeVariants} />
              </div>

              {/* Arrow → */}
              <div className="rag-hcol rag-hcol-arrow">
                <FlowArrow isInView={isInView} delay={0.5} />
              </div>

              {/* Col 5: LLM Reranker */}
              <div className="rag-hcol">
                <RagNode name="LLM Reranker" icon="🏆" color="var(--pink)" subtitle="Single-call scoring" onClick={() => handleNodeClick('LLM Reranker')} variants={nodeVariants} />
              </div>
            </div>

          </div>

          {/* ── INDEXING PIPELINE ── */}
          <div className="rag-pipeline-boundary rag-pipeline-indexing">
            <div className="rag-boundary-label">
              <span>📥</span>
              <span>INDEXING PIPELINE</span>
            </div>

            <div className="rag-flow-row rag-flow-wrap">
              <RagNode name="Documents" icon="📄" color="var(--amber)" subtitle="PDFs · Markdown" onClick={() => handleNodeClick('Documents')} variants={nodeVariants} />
              <FlowArrow isInView={isInView} delay={0.4} />
              <RagNode name="MarkdownNodeParser" icon="✂️" color="var(--accent)" subtitle="Heading-aware chunks" onClick={() => handleNodeClick('MarkdownNodeParser')} variants={nodeVariants} />
              <FlowArrow isInView={isInView} delay={0.5} />
              <RagNode name="SentenceSplitter" icon="📐" color="var(--accent)" subtitle="1024 tok · 200 overlap" onClick={() => handleNodeClick('SentenceSplitter')} variants={nodeVariants} />
              <FlowArrow isInView={isInView} delay={0.6} />
              <RagNode name="Embedding" icon="🧬" color="var(--pink)" subtitle="ada-002" onClick={() => handleNodeClick('Embedding')} variants={nodeVariants} />
              <FlowArrow isInView={isInView} delay={0.7} />
              <RagNode name="pgvector Store" icon="🗄️" color="var(--purple)" subtitle="VectorStoreIndex" onClick={() => handleNodeClick('pgvector Store')} variants={nodeVariants} />
            </div>
          </div>

          {/* ── CONTEXT LAYERS ── */}
          <div className="rag-pipeline-boundary rag-pipeline-context">
            <div className="rag-boundary-label">
              <span>📋</span>
              <span>CONTEXT LAYERS</span>
              <span className="rag-boundary-meta">Multi-layer enrichment · fail-open</span>
            </div>

            <motion.div className="rag-context-grid" variants={containerVariants}>
              {contextLayers.map((cl) => (
                <motion.div
                  key={cl.label}
                  className="rag-context-card"
                  variants={nodeVariants}
                  onClick={() => setSelectedContext(cl)}
                  whileHover={{ y: -2, transition: { duration: 0.15 } }}
                >
                  <div className="rag-context-icon">{cl.icon}</div>
                  <div className="rag-context-label">{cl.label}</div>
                  {cl.count && <div className="rag-context-count">{cl.count}</div>}
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>

      <Modal open={!!selectedNode} onClose={() => setSelectedNode(null)}>
        {selectedNode && (
          <div className="modal-mcp">
            <div className="modal-agent-header" style={{ marginBottom: 16 }}>
              <div className="modal-agent-badge" style={{ background: `color-mix(in srgb, ${selectedNode.color} 15%, transparent)`, color: selectedNode.color, fontSize: 20, width: 44, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {selectedNode.icon}
              </div>
              <div>
                <h3 className="modal-mcp-title">{selectedNode.name}</h3>
              </div>
            </div>
            <p className="modal-mcp-desc" style={{ marginBottom: 16 }}>{selectedNode.desc}</p>
            {selectedNode.tech && (
              <div className="modal-mcp-section">
                <h4>Technical Details</h4>
                <div className="modal-mcp-tools" style={{ marginTop: 8 }}>
                  {selectedNode.tech.map((t) => (
                    <code key={t} className="modal-tool-tag">{t}</code>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal open={!!selectedContext} onClose={() => setSelectedContext(null)}>
        {selectedContext && (
          <div className="modal-mcp">
            <div className="modal-agent-header" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 24 }}>{selectedContext.icon}</div>
              <div>
                <h3 className="modal-mcp-title">{selectedContext.label}</h3>
                {selectedContext.count && <span style={{ fontSize: 12, color: 'var(--text-ter)' }}>{selectedContext.count} items</span>}
              </div>
            </div>
            <p className="modal-mcp-desc">{selectedContext.desc}</p>
          </div>
        )}
      </Modal>
    </section>
  )
}
