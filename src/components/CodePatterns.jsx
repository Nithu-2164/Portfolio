import { useState } from 'react'
import { motion } from 'framer-motion'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
}

const tabs = [
  { id: 'sdk', label: 'Agent SDK' },
  { id: 'mcp', label: 'MCP Server' },
  { id: 'hooks', label: 'Hook Governance' },
  { id: 'prompt', label: 'Prompt Architecture' },
]

function SdkCode() {
  return (
    <div className="code-block">
      <span className="code-label">Python — Agent SDK Orchestration</span>
      <pre>{`\
`}<span className="kw">from</span>{` claude_agent_sdk `}<span className="kw">import</span>{` (
    `}<span className="type">ClaudeSDKClient</span>{`, `}<span className="type">ClaudeAgentOptions</span>{`,
    `}<span className="type">AgentDefinition</span>{`, `}<span className="type">McpSdkServerConfig</span>{`, `}<span className="type">HookMatcher</span>{`
)

`}<span className="kw">async def</span>{` `}<span className="fn">run_orchestrator</span>{`(query: `}<span className="type">str</span>{`, session_id: `}<span className="type">str</span>{`):
    subagents = [
        `}<span className="type">AgentDefinition</span>{`(
            name=`}<span className="str">"metric-extractor"</span>{`,
            description=`}<span className="str">"Resolves natural-language to metric IDs"</span>{`,
            model=`}<span className="str">"haiku"</span>{`,
            tools=[`}<span className="str">"metric_search"</span>{`, `}<span className="str">"dimension_search"</span>{`],
            maxTurns=`}<span className="num">10</span>{`,
            prompt=`}<span className="fn">load_prompt</span>{`(`}<span className="str">"metric_extractor.txt"</span>{`),
        ),
        `}<span className="type">AgentDefinition</span>{`(
            name=`}<span className="str">"data-analyzer"</span>{`,
            model=`}<span className="str">"sonnet"</span>{`,
            tools=[`}<span className="str">"query_commands"</span>{`, `}<span className="str">"compute_analysis"</span>{`],
            maxTurns=`}<span className="num">20</span>{`,
        ),
        `}<span className="cm"># ... 7 more subagents</span>{`
    ]

    options = `}<span className="type">ClaudeAgentOptions</span>{`(
        model=`}<span className="str">"sonnet"</span>{`,
        system_prompt=`}<span className="fn">build_system_prompt</span>{`(user_ctx),
        max_turns=`}<span className="num">40</span>{`,
        mcp_servers=[srv.`}<span className="fn">sdk_config</span>{`() `}<span className="kw">for</span>{` srv `}<span className="kw">in</span>{` servers],
        agents=subagents,
        hooks=[
            `}<span className="type">HookMatcher</span>{`(`}<span className="str">"PreToolUse"</span>{`,  handler=`}<span className="fn">enforce_scope</span>{`),
            `}<span className="type">HookMatcher</span>{`(`}<span className="str">"PostToolUse"</span>{`, handler=`}<span className="fn">track_budget</span>{`),
            `}<span className="type">HookMatcher</span>{`(`}<span className="str">"SubagentStop"</span>{`, handler=`}<span className="fn">collect_usage</span>{`),
        ],
        resume=session_id,
    )

    `}<span className="kw">async with</span>{` `}<span className="type">ClaudeSDKClient</span>{`(options) `}<span className="kw">as</span>{` client:
        `}<span className="kw">async for</span>{` event `}<span className="kw">in</span>{` client.`}<span className="fn">query</span>{`(query):
            `}<span className="kw">yield</span>{` `}<span className="fn">process_event</span>{`(event)`}</pre>
    </div>
  )
}

function McpCode() {
  return (
    <div className="code-block">
      <span className="code-label">Python — FastMCP Server</span>
      <pre>{`\
`}<span className="kw">from</span>{` mcp.server.fastmcp `}<span className="kw">import</span>{` `}<span className="type">FastMCP</span>{`

mcp = `}<span className="type">FastMCP</span>{`(`}<span className="str">"metric-search"</span>{`)

`}<span className="kw">@</span>{`mcp.`}<span className="fn">tool</span>{`()
`}<span className="kw">async def</span>{` `}<span className="fn">search_metrics</span>{`(
    query: `}<span className="type">str</span>{`,
    cube: `}<span className="type">str</span>{` | `}<span className="type">None</span>{` = `}<span className="num">None</span>{`,
    limit: `}<span className="type">int</span>{` = `}<span className="num">10</span>{`
) `}<span className="op">{'-> '}</span>{`  `}<span className="type">list</span>{`[`}<span className="type">dict</span>{`]:
    `}<span className="str">"""Search the metric catalog by NL query."""</span>{`

    `}<span className="cm"># Stage 1: In-memory scoring</span>{`
    candidates = `}<span className="fn">score_catalog</span>{`(query, cube)

    `}<span className="cm"># Stage 2: LLM reranker</span>{`
    reranked = `}<span className="kw">await</span>{` `}<span className="fn">llm_rerank</span>{`(
        query=query,
        candidates=candidates[:`}<span className="num">20</span>{`],
    )
    `}<span className="kw">return</span>{` reranked[:limit]

`}<span className="cm"># Expose as in-process SDK server</span>{`
`}<span className="kw">def</span>{` `}<span className="fn">sdk_config</span>{`():
    `}<span className="kw">return</span>{` `}<span className="type">McpSdkServerConfig</span>{`(type=`}<span className="str">"sdk"</span>{`, server=mcp)`}</pre>
    </div>
  )
}

function HooksCode() {
  return (
    <div className="code-block">
      <span className="code-label">Python — Hook Governance</span>
      <pre>{`\
`}<span className="type">_TOOL_CALL_BUDGET</span>{` = {`}<span className="str">"query_commands"</span>{`: `}<span className="num">15</span>{`, `}<span className="str">"code_interpreter"</span>{`: `}<span className="num">5</span>{`}
`}<span className="type">_MAX_REPEATED_CALLS</span>{` = `}<span className="num">3</span>{`

`}<span className="kw">async def</span>{` `}<span className="fn">enforce_tool_scope</span>{`(event):
    `}<span className="str">"""Block tools not in the agent's scope."""</span>{`
    agent = event.agent_name
    tool = event.tool_name
    allowed = `}<span className="type">AGENT_TOOL_MAP</span>{`.get(agent, set())

    `}<span className="kw">if</span>{` tool `}<span className="kw">not in</span>{` allowed:
        `}<span className="kw">return</span>{` `}<span className="type">BlockDecision</span>{`(
            reason=`}<span className="str">f"</span>{`{tool}`}<span className="str"> not in scope for </span>{`{agent}`}<span className="str">"</span>{`
        )

    `}<span className="cm"># Check user cancellation</span>{`
    `}<span className="kw">if</span>{` `}<span className="fn">is_cancelled</span>{`(event.session_id):
        `}<span className="kw">return</span>{` `}<span className="type">BlockDecision</span>{`(reason=`}<span className="str">"Cancelled"</span>{`)

`}<span className="kw">async def</span>{` `}<span className="fn">track_tool_budget</span>{`(event):
    `}<span className="str">"""Block when budget exceeded."""</span>{`
    tool = event.tool_name
    budget = `}<span className="type">_TOOL_CALL_BUDGET</span>{`.get(tool, `}<span className="num">50</span>{`)

    state = `}<span className="fn">get_state</span>{`(event.session_id)
    state.counts[tool] += `}<span className="num">1</span>{`

    `}<span className="cm"># Block identical-arg repeats</span>{`
    key = (tool, `}<span className="fn">hash_args</span>{`(event.tool_input))
    `}<span className="kw">if</span>{` state.history.count(key) >= `}<span className="type">_MAX_REPEATED_CALLS</span>{`:
        `}<span className="kw">return</span>{` `}<span className="type">BlockDecision</span>{`(
            reason=`}<span className="str">"Identical call repeated 3x"</span>{`
        )`}</pre>
    </div>
  )
}

function PromptCode() {
  return (
    <div className="code-block">
      <span className="code-label">Prompt Architecture — Progressive Disclosure</span>
      <pre>{`\
`}<span className="cm"># THIN ROUTER (~350 tokens, always loaded)</span>{`
`}<span className="str">{`"""You are the ORCHESTRATOR for a healthcare
analytics platform.

Classify the user's question:
  → out_of_scope: not analytics-related
  → informational: answered from metadata
  → simple: single metric, one pipeline call
  → complex: multi-step, needs subagents

Call datachat_route to classify, then follow
the route-specific guidance."""`}</span>{`

`}<span className="cm"># COMPLEX PLAYBOOK (~15k tokens, loaded on demand)</span>{`
`}<span className="str">{`"""═══ ORCHESTRATOR PLAYBOOK ═══

You have 9 subagents. Use the right one:
  metric-extractor  → resolve NL to metric IDs
  data-analyzer     → run analytical pipelines
  insights-analyzer → generate business insights
  root-cause        → why did metric change?
  viz-agent         → chart spec generation

═══ ANALYSIS ENGINE ═══
1. Resolve metric (1 LLM call)
2. Plan independent slices (1 LLM call)
3. Fetch every slice IN PARALLEL
4. For each: deterministic compute OR stats
5. Cross-slice synthesis ∥ chart generation
6. Synthesize → canvas → emit"""`}</span></pre>
    </div>
  )
}

const codeMap = { sdk: SdkCode, mcp: McpCode, hooks: HooksCode, prompt: PromptCode }

export default function CodePatterns() {
  const [active, setActive] = useState('sdk')
  const CodeComponent = codeMap[active]

  return (
    <section className="section" id="code">
      <div className="container">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-label">Code Samples</div>
          <h2 className="section-title">Implementation Patterns</h2>
          <p className="section-desc">
            Representative patterns demonstrating architecture decisions — generic examples, not proprietary code.
          </p>
        </motion.div>

        <div className="tab-buttons">
          {tabs.map((t) => (
            <button
              key={t.id}
              className={`tab-btn ${active === t.id ? 'active' : ''}`}
              onClick={() => setActive(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <CodeComponent />
      </div>
    </section>
  )
}
