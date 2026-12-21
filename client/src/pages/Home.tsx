import { useMemo, useState } from "react";
import { useTheme } from "../contexts/ThemeContext";
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, Compass, ExternalLink,
  GitBranch, Layers3, LockKeyhole, Map, Menu, Network, RotateCcw,
  Sparkles, SlidersHorizontal, Terminal, WandSparkles
} from "lucide-react";
import catalog from "../data/agent-catalog.json";
import modelCatalog from "../data/model-catalog.json";

type Option = { label: string; value: string; note?: string };
type Question = { id: string; kicker: string; title: string; subtitle: string; options: Option[] };
type AnswerMap = Record<string, string>;
type CatalogOption = typeof catalog.options[number];
type ModelOption = typeof modelCatalog.options[number];

const questions: Question[] = [
  { id: "goal", kicker: "Waypoint 01 / intent", title: "What are you hoping an agent helps you do?", subtitle: "Pick the closest starting point. You can be more than one kind of person.", options: [
    { label: "Make me faster at repeatable work", value: "automation", note: "Ops, research, inboxes, handoffs" }, { label: "Help me build and ship things", value: "build", note: "Code, prototypes, products" }, { label: "Think alongside me", value: "thinking", note: "Writing, planning, decisions" }, { label: "Explore what’s possible", value: "explore", note: "Experiments, weird workflows" },
  ]},
  { id: "tasks", kicker: "Waypoint 02 / workload", title: "Which kind of work shows up most?", subtitle: "This helps us distinguish a chat app from a system that can take a route for you.", options: [
    { label: "Short, focused tasks", value: "short" }, { label: "Multi-step projects", value: "long" }, { label: "Ongoing background work", value: "background" }, { label: "A mix — I want flexibility", value: "mix" },
  ]},
  { id: "comfort", kicker: "Waypoint 03 / comfort", title: "How technical do you want the setup to feel?", subtitle: "No wrong answer. The best tool is the one you’ll actually use next week.", options: [
    { label: "Open it and go", value: "no-code" }, { label: "Some settings are fine", value: "light-code" }, { label: "I like terminals and config", value: "code" }, { label: "I want to build the system", value: "deep-code" },
  ]},
  { id: "autonomy", kicker: "Waypoint 04 / autonomy", title: "How much should the agent do without asking?", subtitle: "Think of this as the size of the agent’s steering wheel.", options: [
    { label: "Stay beside me", value: "copilot" }, { label: "Handle a step, then check in", value: "supervised" }, { label: "Run a whole workflow", value: "autonomous" }, { label: "Let me tune the boundary", value: "tunable" },
  ]},
  { id: "data", kicker: "Waypoint 05 / privacy", title: "Where should your work and context live?", subtitle: "We’ll show options from hosted-first to local-first.", options: [
    { label: "I’m happy with hosted tools", value: "hosted" }, { label: "A private workspace is important", value: "private" }, { label: "Local / self-hosted by default", value: "local" }, { label: "Different answer for different work", value: "hybrid" },
  ]},
  { id: "integrations", kicker: "Waypoint 06 / connective tissue", title: "What should your agent be able to reach?", subtitle: "Pick the world it needs to move through.", options: [
    { label: "Browser, email, and documents", value: "browser" }, { label: "Code, files, and a terminal", value: "dev" }, { label: "APIs, databases, and internal tools", value: "api" }, { label: "Mostly a blank canvas", value: "blank" },
  ]},
  { id: "collab", kicker: "Waypoint 07 / team shape", title: "Who is this route for?", subtitle: "Different collaboration patterns call for different surfaces.", options: [
    { label: "Just me", value: "solo" }, { label: "Me + a few collaborators", value: "small-team" }, { label: "A larger team with shared standards", value: "team" }, { label: "I’m designing for other people", value: "platform" },
  ]},
  { id: "budget", kicker: "Waypoint 08 / reality check", title: "What kind of budget feels right for now?", subtitle: "We’ll include free and paid paths where they genuinely fit.", options: [
    { label: "Free / open source first", value: "free" }, { label: "A small monthly tool budget", value: "small" }, { label: "I’ll pay for leverage", value: "paid" }, { label: "I’m comparing total cost", value: "total" },
  ]},
  { id: "shape", kicker: "Waypoint 09 / workflow shape", title: "Which picture feels closest to your ideal?", subtitle: "Don’t overthink it — choose the shape you’d like to inhabit.", options: [
    { label: "One calm home base", value: "home" }, { label: "A workbench with tools", value: "workbench" }, { label: "A small team of specialists", value: "crew" }, { label: "A network I can orchestrate", value: "network" },
  ]},
  { id: "experiment", kicker: "Waypoint 10 / curiosity", title: "How much do you want to experiment?", subtitle: "Your results will include at least one path outside the obvious shortlist.", options: [
    { label: "Give me the proven path", value: "proven" }, { label: "Show me one interesting alternative", value: "curious" }, { label: "I want the unusual stuff", value: "unusual" }, { label: "Surprise me", value: "surprise" },
  ]},
  { id: "next", kicker: "Waypoint 11 / next move", title: "What would make a recommendation feel useful?", subtitle: "This shapes the explanation you’ll get at the end.", options: [
    { label: "A clear first step", value: "step" }, { label: "A comparison I can share", value: "compare" }, { label: "A setup path with guardrails", value: "setup" }, { label: "A map of the whole landscape", value: "map" },
  ]},
  { id: "joy", kicker: "Waypoint 12 / the fun part", title: "When you want a challenge or something fun on your computer, what sounds appealing?", subtitle: "This is where the less-obvious routes can find you.", options: [
    { label: "Scroll through new models and try strange ones", value: "model-rabbit-hole", note: "Hugging Face, Ollama, Unsloth" }, { label: "Make a small image, animation, or video", value: "show-media", note: "ComfyUI, Forge, Wan, OpenFilm" }, { label: "Build a character, world, or ongoing story", value: "roleplay", note: "SillyTavern, KoboldCpp, local models" }, { label: "Make an agent that actually does things", value: "agent-rabbit-hole", note: "OpenClaw, Hermes, Agent Zero" },
  ]},
  { id: "rabbit", kicker: "Waypoint 13 / rabbit hole", title: "Which kind of rabbit hole would you happily lose an afternoon in?", subtitle: "You do not need a work reason for the thing you enjoy learning.", options: [
    { label: "Model cards, checkpoints, and benchmarks", value: "model-rabbit-hole" }, { label: "Terminals, repos, and tiny command-line tools", value: "terminal-rabbit-hole" }, { label: "Workflows, nodes, and connected systems", value: "show-workflow" }, { label: "Editing, images, and moving pictures", value: "show-media" },
  ]},
  { id: "show", kicker: "Waypoint 14 / show and tell", title: "What would you most like to show a friend?", subtitle: "Your answer points toward a capability, not a job title.", options: [
    { label: "A model running privately on my laptop", value: "show-model" }, { label: "A short image or video I made", value: "show-media" }, { label: "An agent completing a real task", value: "show-agent" }, { label: "A workflow I can draw and explain", value: "show-workflow" },
  ]},
  { id: "edge", kicker: "Waypoint 15 / edge of the map", title: "How close do you want to travel to the edge of the map?", subtitle: "We’ll keep the path legible, even when the options get unusual.", options: [
    { label: "Keep me on the proven path", value: "edge-mainstream" }, { label: "Show me open models and local control", value: "edge-open-models" }, { label: "Show me lower-refusal and behavior-editing research", value: "edge-open-models" }, { label: "Give me one weird, delightful detour", value: "local-curiosity" },
  ]},
];

const modelQuestions: Question[] = [
  { id: "hardware", kicker: "Model route 01 / hardware", title: "What can the model actually run on?", subtitle: "A practical constraint is more useful than a benchmark number.", options: [
    { label: "No GPU — cloud-only is fine", value: "no-gpu" }, { label: "RAM-only or CPU-friendly", value: "ram-only" }, { label: "About 8 GB of VRAM", value: "vram-8" }, { label: "About 12 GB of VRAM", value: "vram-12" }, { label: "24 GB class", value: "vram-24" }, { label: "48 GB or more", value: "vram-48" },
  ]},
  { id: "privacy", kicker: "Model route 02 / privacy", title: "Where should inference happen?", subtitle: "Local control, a deliberate hybrid, or the convenience of a hosted API.", options: [
    { label: "Local-first", value: "local-first" }, { label: "Hybrid is sensible", value: "hybrid" }, { label: "Cloud is fine", value: "cloud-fine" },
  ]},
  { id: "task", kicker: "Model route 03 / task", title: "What should this model help you make?", subtitle: "The model family matters as much as the harness around it.", options: [
    { label: "Chat and reasoning", value: "chat" }, { label: "Code and terminal work", value: "code" }, { label: "Images", value: "images" }, { label: "Video", value: "video" }, { label: "Automation, search, and retrieval", value: "automation" },
  ]},
  { id: "censorship", kicker: "Model route 04 / posture", title: "How much provider policy should shape the route?", subtitle: "This is about control and behavior, not a promise about outputs.", options: [
    { label: "I want lower-refusal / open exploration", value: "unrestricted" }, { label: "Balanced is fine", value: "balanced" }, { label: "Provider-policy is acceptable", value: "provider-policy" },
  ]},
  { id: "budget", kicker: "Model route 05 / budget", title: "What kind of cost feels right?", subtitle: "Include the cost of hardware, hosting, and your own time.", options: [
    { label: "Free / open weights first", value: "free" }, { label: "A small budget", value: "small" }, { label: "Paid for leverage", value: "paid" },
  ]},
  { id: "setup", kicker: "Model route 06 / rabbit hole", title: "How much setup do you want to own?", subtitle: "The right model is the one whose setup you will actually finish.", options: [
    { label: "Easy and ready to use", value: "easy" }, { label: "Some tuning is welcome", value: "some-tuning" }, { label: "I like deep model rabbit holes", value: "deep" },
  ]},
];

function scoreTool(tool: CatalogOption, answers: AnswerMap) {
  const matched = Object.values(answers).reduce((score, answer) => score + (tool.fitSignals.includes(answer) ? 2 : 0), 0);
  const statusPenalty = tool.status === "active" || tool.status === "active-technique" ? 0 : -12;
  const curiosityBonus = answers.experiment === "unusual" || answers.experiment === "surprise" ? (tool.fitSignals.includes("model-rabbit-hole") || tool.fitSignals.includes("edge-open-models") ? 3 : 0) : 0;
  return matched + curiosityBonus + statusPenalty;
}

function scoreModel(model: ModelOption, answers: AnswerMap) {
  let score = 0;
  const signals = model.fitSignals;
  if (signals.includes(answers.hardware)) score += 5;
  if (answers.hardware === "no-gpu" && model.localCloud === "Cloud") score += 5;
  if (answers.hardware === "ram-only" && signals.includes("ram-only")) score += 5;
  if (answers.privacy === "local-first" && model.localCloud.includes("Local")) score += 5;
  if (answers.privacy === "cloud-fine" && model.localCloud.includes("Cloud")) score += 4;
  if (answers.privacy === "hybrid" && (model.localCloud.includes("Local") || model.localCloud.includes("Cloud"))) score += 2;
  if (signals.includes(answers.task)) score += 5;
  if (answers.censorship === "unrestricted" && (signals.includes("unrestricted") || signals.includes("edge-open-models"))) score += 7;
  if (answers.censorship === "provider-policy" && signals.includes("provider-policy")) score += 5;
  if (answers.censorship === "balanced" && !signals.includes("unrestricted")) score += 2;
  if (signals.includes(answers.budget)) score += 3;
  if (answers.setup === "deep" && (signals.includes("model-rabbit-hole") || model.isLessMainstream)) score += 4;
  if (answers.setup === "easy" && (signals.includes("proven") || model.localCloud === "Cloud")) score += 3;
  return score;
}

function colorForPattern(pattern: string) { return pattern === "home-base" ? "cobalt" : pattern === "workbench" ? "vermilion" : pattern === "specialist-crew" ? "plum" : "mint"; }
function Brand() { return <div className="brand"><span className="brand-mark"><Compass size={18} strokeWidth={1.8} /></span><span>AGENT ATLAS</span></div>; }
function ThemeControl() { const { theme, setTheme } = useTheme(); return <label className="theme-control" title="Choose light, dark, or system theme"><span>Theme</span><select aria-label="Theme" value={theme} onChange={(event) => setTheme(event.target.value as "light" | "dark" | "system")}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>; }

function Landing({ onStart, onMap }: { onStart: () => void; onMap: () => void }) {
  return <main className="landing-shell"><header className="topbar"><Brand /><nav><a href="#how">How it works</a><a href="#patterns">Agent patterns</a><a href="#roll-your-own">Roll your own</a><button className="text-button" onClick={onMap}>Explore the map <ArrowRight size={15}/></button></nav><ThemeControl/><button className="mobile-menu"><Menu size={20}/></button></header><section className="hero container"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> A field guide for the agent era</div><h1>Find your best<br/><em>next move.</em></h1><p className="hero-lede">Not every problem needs an agent. Not every agent lives in a chat window. Answer easy questions about how you work <em>and what you enjoy</em> to uncover a handful of paths that fit.</p><div className="hero-actions"><button className="primary-button" onClick={onStart}>Start the route <ArrowRight size={17}/></button><button className="secondary-button" onClick={onMap}><Map size={16}/> See the landscape</button></div><div className="hero-note"><span>15 waypoints</span><span className="note-separator">·</span><span>{catalog.options.length} options</span><span className="note-separator">·</span><span>Updated {catalog.lastUpdatedLabel}</span></div></div><div className="hero-map" aria-label="Illustrated map of agent pathways"><div className="map-stamp">FIELD<br/>NOTE<br/><b>001</b></div><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="map-node node-a"><Terminal size={16}/><span>local</span></div><div className="map-node node-b"><Sparkles size={16}/><span>thinking</span></div><div className="map-node node-c"><Network size={16}/><span>systems</span></div><div className="map-node node-d"><GitBranch size={16}/><span>build</span></div><div className="map-center"><Compass size={38} strokeWidth={1.2}/><span>your<br/>route</span></div><div className="route-line line-one"/><div className="route-line line-two"/><div className="route-line line-three"/></div></section><section className="intro-strip" id="how"><div className="container strip-inner"><div><span className="section-index">01</span><strong>First, we orient.</strong><p>A quick visual tour of the agent landscape — from calm hosted apps to local, multi-agent systems.</p></div><div><span className="section-index">02</span><strong>Then, we ask.</strong><p>Fifteen simple questions about your work, your curiosity, and how much control you want.</p></div><div><span className="section-index">03</span><strong>Finally, options.</strong><p>A varied shortlist from a versioned catalog, with the “why,” the tradeoffs, and a clear first step.</p></div></div></section><section className="patterns container" id="patterns"><div className="section-heading"><div><div className="eyebrow">The landscape, in four shapes</div><h2>Different jobs need<br/><em>different shapes.</em></h2></div><p>Before you pick a product, it helps to notice what kind of relationship you’re reaching for.</p></div><div className="pattern-grid"><PatternCard icon={<Sparkles/>} title="A home base" text="One polished place to think, write, research, and hand off a task." color="cobalt"/><PatternCard icon={<SlidersHorizontal/>} title="A workbench" text="A visible chain of tools, triggers, and agent steps you can tune." color="vermilion"/><PatternCard icon={<GitBranch/>} title="A specialist crew" text="Several focused agents with roles, tasks, and a shared process." color="plum"/><PatternCard icon={<Layers3/>} title="A local layer" text="Your files, models, terminal, and private environment as the agent’s world." color="mint"/></div></section><RollYourOwn/><footer className="site-footer container"><Brand/><span>Made for people who want to see the whole map.</span><span>© 2026</span></footer></main>;
}

function PatternCard({ icon, title, text, color }: { icon: React.ReactNode; title: string; text: string; color: string }) { return <div className={`pattern-card ${color}`}><div className="pattern-icon">{icon}</div><h3>{title}</h3><p>{text}</p><span className="pattern-arrow"><ArrowRight size={15}/></span></div>; }

function RollYourOwn() {
  const loop = `// A language-agnostic agent loop: model + tools + memory + loop
// 01. Start with a small, explicit goal.
goal = input.goal

// 02. Describe the tools in a schema the model can inspect.
tools = {
    search: { description: "Search approved sources", schema: SearchArgs },
    read_file: { description: "Read one workspace file", schema: FileArgs },
    write_file: { description: "Write one proposed change", schema: WriteArgs },
    ask_user: { description: "Pause for a human decision", schema: AskArgs },
}

// 03. Keep durable memory separate from the conversation transcript.
memory = load_memory(scope = goal.owner)
messages = []
step = 0
max_steps = 24
done = false

// 04. Every turn rebuilds context from the current state.
while not done:
    step = step + 1

    if step > max_steps:
        return "Stopped safely: the step budget was reached."

    recent = messages[-12:]
    relevant_memory = retrieve(memory, query = goal.text, limit = 8)

    context = {
        "goal": goal,
        "step": step,
        "memory": relevant_memory,
        "recent_messages": recent,
        "tools": schemas(tools),
        "rules": [
            "Use a tool when evidence is missing.",
            "Ask before irreversible or external actions.",
            "Cite files and sources in the final answer.",
            "Stop when the requested outcome is verified.",
        ],
    }

    // 05. Ask the model for exactly one next action.
    reply = model.generate(context)
    messages.append(reply)

    // 06. Validate the model's proposed action before execution.
    if reply.type == "tool_call":
        if reply.name not in tools:
            messages.append(error("Unknown tool; choose from the schema."))
            continue

        tool = tools[reply.name]
        args = validate(reply.arguments, tool.schema)

        if not args.valid:
            messages.append(error("Arguments failed validation."))
            continue

        // 07. Gate risky tools with a human or policy check.
        if tool.requires_confirmation:
            decision = ask_user(
                summary = summarize_action(reply.name, args),
                risk = tool.risk,
            )
            if decision != "approved":
                messages.append({ "role": "system", "content": "Action declined." })
                continue

        // 08. Run the tool with a timeout and a narrow workspace scope.
        result = tool.run(args, timeout = 30, scope = goal.workspace)
        messages.append({ "role": "tool", "name": reply.name, "result": result })

        // 09. Store only useful, bounded facts in memory.
        if result.success:
            memory = remember(memory, summarize(result), ttl = "30d")
        else:
            messages.append(error("Tool failed; inspect the result and adapt."))
        continue

    // 10. A final answer must include evidence and a stopping reason.
    if reply.type == "final":
        evidence = collect_evidence(messages)
        if not verified(reply, evidence):
            messages.append({ "role": "system", "content": "Verify the result before stopping." })
            continue

        save_memory(memory)
        done = true
        return format_answer(reply.text, evidence)

    // 11. Keep unexpected output visible instead of silently looping.
    messages.append({
        "role": "system",
        "content": "Choose one declared tool or return a final answer with evidence.",
    })`;
  return <section className="roll-your-own container" id="roll-your-own"><div className="section-heading"><div><div className="eyebrow">The map behind the map</div><h2>Roll <em>your own.</em></h2></div><p>You do not need to start by building a framework. Move one level at a time, and keep the boundary visible.</p></div><div className="roll-grid"><article className="roll-card"><span className="section-index">01 / no-code</span><h3>Connect a route</h3><p>Use n8n, Dify, or Open WebUI to draw a pipeline: trigger, context, model, action, human check.</p><div className="tag-row"><span>n8n</span><span>Dify</span><span>Open WebUI</span></div></article><article className="roll-card"><span className="section-index">02 / low-code</span><h3>Give roles a shape</h3><p>Use AG2 or CrewAI when the useful abstraction is a config-driven crew with explicit roles and handoffs.</p><div className="tag-row"><span>AG2</span><span>CrewAI</span><span>roles + tasks</span></div></article><article className="roll-card roll-code"><span className="section-index">03 / code</span><h3>Keep the loop small</h3><p>At the center is not magic. It is a model, tools, memory, and a loop with a stopping rule.</p><pre><code>{loop}</code></pre></article></div></section>;
}

function Quiz({ onFinish, onBack }: { onFinish: (answers: AnswerMap) => void; onBack: () => void }) { const [step, setStep] = useState(0); const [answers, setAnswers] = useState<AnswerMap>({}); const q = questions[step]; const progress = Math.round((step / questions.length) * 100); const choose = (value: string) => { const next = { ...answers, [q.id]: value }; setAnswers(next); window.setTimeout(() => step === questions.length - 1 ? onFinish(next) : setStep(step + 1), 180); }; return <main className="quiz-shell"><header className="quiz-top"><button className="back-link" onClick={step === 0 ? onBack : () => setStep(step - 1)}><ArrowLeft size={16}/> {step === 0 ? "Back to atlas" : "Previous"}</button><Brand/><ThemeControl/><span className="quiz-count">{String(step + 1).padStart(2, "0")} / {String(questions.length).padStart(2, "0")}</span></header><div className="progress-track"><div style={{ width: `${Math.max(8, progress)}%` }}/></div><div className="quiz-layout container"><aside className="quiz-aside"><div className="eyebrow">Your route</div><div className="route-stack">{questions.map((item, i) => <div key={item.id} className={`route-step ${i === step ? "active" : i < step ? "done" : ""}`}><span>{i < step ? <Check size={12}/> : String(i + 1).padStart(2, "0")}</span><label>{item.kicker.split(" / ")[1]}</label></div>)}</div><div className="aside-tip"><WandSparkles size={16}/><p>There’s no perfect answer. Your job is just to keep moving.</p></div></aside><section className="question-panel"><div className="question-kicker">{q.kicker}</div><h1>{q.title}</h1><p className="question-subtitle">{q.subtitle}</p><div className="options-list">{q.options.map((option, i) => <button key={`${q.id}-${option.value}-${i}`} className={`option-row ${answers[q.id] === option.value ? "selected" : ""}`} onClick={() => choose(option.value)}><span className="option-number">{String.fromCharCode(65 + i)}</span><span className="option-copy"><strong>{option.label}</strong>{option.note && <small>{option.note}</small>}</span><ArrowRight size={17}/></button>)}</div><div className="question-foot"><span><LockKeyhole size={13}/> Your answers stay in this browser</span><span>{Object.keys(answers).length} answered</span></div></section></div></main>; }

function Results({ answers, onRestart, onBackToQuiz, onFindModel }: { answers: AnswerMap; onRestart: () => void; onBackToQuiz: () => void; onFindModel: (tool: CatalogOption) => void }) {
  const ranked = useMemo(() => [...catalog.options].sort((a, b) => scoreTool(b, answers) - scoreTool(a, answers)), [answers]);
  const featured = useMemo(() => { const picked: CatalogOption[] = []; const patterns = new Set<string>(); for (const item of ranked) { if (item.status !== "active" && item.status !== "active-technique") continue; if (patterns.has(item.pattern)) continue; picked.push(item); patterns.add(item.pattern); if (picked.length === 3) break; } return picked; }, [ranked]);
  const profile = answers.goal === "build" ? "the systems-minded builder" : answers.goal === "automation" ? "the workflow shaper" : answers.goal === "explore" ? "the curious cartographer" : answers.goal === "thinking" ? "the thoughtful operator" : "the open-ended experimenter";
  return <main className="results-shell"><header className="topbar container"><Brand/><div className="result-actions"><ThemeControl/><button className="text-button" onClick={onBackToQuiz}><SlidersHorizontal size={15}/> Adjust answers</button><button className="icon-button" onClick={onRestart} title="Restart"><RotateCcw size={17}/></button></div></header><section className="results-hero container"><div className="eyebrow"><span className="eyebrow-dot"/> Your field note is ready</div><h1>You’re <em>{profile}.</em></h1><p>There’s no one “best” agent for you — there’s a useful constellation. Start with the route that feels most natural, then borrow pieces from the others.</p><div className="result-stats"><div><b>{catalog.options.length}</b><span>catalog options</span></div><div><b>{Object.keys(answers).length}</b><span>signals considered</span></div><div><b>{catalog.lastUpdatedLabel}</b><span>last updated</span></div></div></section><section className="recommendations container"><div className="recommendation-intro"><div><span className="section-index">02</span><h2>Your shortlist</h2></div><p>Ranked by fit, then intentionally varied so you can see more than one way forward.</p></div><div className="recommendation-grid">{featured.map((tool, index) => <ToolCard key={tool.id} tool={tool} index={index} answers={answers} onFindModel={() => onFindModel(tool)}/>)}</div></section><section className="next-section container"><div className="next-card"><div><div className="eyebrow">A useful next move</div><h2>Try the smallest version<br/><em>of the route.</em></h2><p>Give your top choice one real task. Not a benchmark. Not a toy prompt. A piece of work you already understand.</p></div><button className="primary-button">Build a tiny experiment <ArrowRight size={16}/></button></div><div className="keep-exploring"><div><span className="section-index">03</span><strong>Keep exploring</strong><p>Want to see beyond your shortlist? The full catalog includes local runtimes, creative tools, gateways, multi-agent frameworks, and less-mainstream research paths.</p></div><div className="trail-links"><button><Network size={16}/> {catalog.options.filter(item => item.pattern === "specialist-crew").length} specialist-crew options <ArrowRight size={14}/></button><button><Terminal size={16}/> {catalog.options.filter(item => item.pattern === "local-layer").length} local-layer options <ArrowRight size={14}/></button><button><Map size={16}/> See the full atlas <ArrowRight size={14}/></button></div></div></section><footer className="site-footer container"><Brand/><span>Options, not verdicts.</span><button className="text-button" onClick={onRestart}>Start over <ArrowRight size={14}/></button></footer></main>;
}

function ToolCard({ tool, index, answers, onFindModel }: { tool: CatalogOption; index: number; answers: AnswerMap; onFindModel: () => void }) { const [open, setOpen] = useState(index === 0); const color = colorForPattern(tool.pattern); const label = tool.status === "active" || tool.status === "active-technique" ? (index === 0 ? "Best starting point" : index === 1 ? "Strong alternative" : "Wildcard route") : "Catalog note"; return <article className={`tool-card ${color} ${index === 0 ? "featured" : ""}`}><div className="tool-top"><div><span className="match-label">{label}</span><h3>{tool.name}</h3><span className="tool-type">{tool.type}</span></div><span className="fit-score">{Math.max(62, Math.min(98, 70 + scoreTool(tool, answers) * 2))}% <small>fit</small></span></div><p className="tool-desc">{tool.description}</p><div className="tag-row">{tool.tags.map(tag => <span key={tag}>{tag}</span>)}</div><div className="why-strip"><Sparkles size={14}/><span><b>Why it surfaced:</b> {tool.why}</span></div><div className="setup-strip"><div><span>Get started</span><a href={tool.officialHomepage} target="_blank" rel="noreferrer">Homepage <ExternalLink size={11}/></a></div><div><span>Install</span><b>{tool.installMethod}</b></div><div><span>Docs</span><a href={tool.docsUrl} target="_blank" rel="noreferrer">Setup guide <ExternalLink size={11}/></a></div><div><span>Verified</span><b>{tool.verifiedOnByField.docsUrl}</b></div></div><button className="model-finder-button" onClick={onFindModel}><Sparkles size={14}/> Find your model <ArrowRight size={14}/></button><button className="details-toggle" onClick={() => setOpen(!open)}>{open ? "Hide details" : "Compare details"}<ChevronDown size={16} className={open ? "rotate" : ""}/></button>{open && <div className="tool-details"><div><span>Strengths</span><b>{tool.strengths}</b></div><div><span>Tradeoff</span><b>{tool.tradeoff}</b></div><div><span>Privacy</span><b>{tool.privacyControl}</b></div><div><span>Censorship</span><b>{tool.censorshipPosture}</b></div><div><span>Setup</span><b>{tool.setupDifficulty}</b></div><div><span>Cost</span><b>{tool.cost}</b></div></div>}<a className="tool-cta" href={tool.sourceUrl} target="_blank" rel="noreferrer">Explore {tool.name} <ExternalLink size={14}/></a></article>; }

function ModelFinder({ tool, onBack, onHome }: { tool: CatalogOption; onBack: () => void; onHome: () => void }) {
  const [step, setStep] = useState(0); const [answers, setAnswers] = useState<AnswerMap>({}); const [done, setDone] = useState(false); const q = modelQuestions[step];
  const choose = (value: string) => { const next = { ...answers, [q.id]: value }; setAnswers(next); window.setTimeout(() => step === modelQuestions.length - 1 ? setDone(true) : setStep(step + 1), 180); };
  const ranked = useMemo(() => { const sorted = [...modelCatalog.options].sort((a, b) => scoreModel(b, answers) - scoreModel(a, answers) || a.name.localeCompare(b.name)); if (answers.censorship === "unrestricted") { const alternative = sorted.findIndex(model => model.isLessMainstream); if (alternative > 2) { const [pick] = sorted.splice(alternative, 1); sorted.splice(2, 0, pick); } } return sorted.slice(0, 3); }, [answers]);
  if (done) return <main className="results-shell model-results"><header className="topbar container"><Brand/><div className="result-actions"><ThemeControl/><button className="text-button" onClick={onBack}><ArrowLeft size={15}/> Back to harnesses</button><button className="icon-button" onClick={onHome} title="Restart"><RotateCcw size={17}/></button></div></header><section className="results-hero container"><div className="eyebrow"><span className="eyebrow-dot"/> Round two / model field note</div><h1>A model route for <em>{tool.name}.</em></h1><p>The harness is the environment. These are a few model paths that could inhabit it — with the practical tradeoffs left visible.</p><div className="result-stats"><div><b>{modelCatalog.options.length}</b><span>model options</span></div><div><b>{Object.keys(answers).length}</b><span>signals considered</span></div><div><b>{modelCatalog.lastUpdatedLabel}</b><span>model data updated</span></div></div></section><section className="recommendations container"><div className="recommendation-intro"><div><span className="section-index">04</span><h2>Model picks</h2></div><p>Two or three useful starting points, including a less-mainstream path when your answers support it.</p></div><div className="recommendation-grid">{ranked.map((model, index) => <ModelCard key={model.id} model={model} index={index} answers={answers}/>)}</div></section><footer className="site-footer container"><Brand/><span>Models are routes, not verdicts.</span><button className="text-button" onClick={onBack}>Back to harnesses <ArrowRight size={14}/></button></footer></main>;
  return <main className="quiz-shell"><header className="quiz-top"><button className="back-link" onClick={step === 0 ? onBack : () => setStep(step - 1)}><ArrowLeft size={16}/> {step === 0 ? "Back to harnesses" : "Previous"}</button><Brand/><ThemeControl/><span className="quiz-count">{String(step + 1).padStart(2, "0")} / {String(modelQuestions.length).padStart(2, "0")}</span></header><div className="progress-track"><div style={{ width: `${Math.max(8, Math.round((step / modelQuestions.length) * 100))}%` }}/></div><div className="quiz-layout container"><aside className="quiz-aside"><div className="eyebrow">Model route</div><p className="finder-harness">Inside <strong>{tool.name}</strong></p><div className="route-stack">{modelQuestions.map((item, i) => <div key={item.id} className={`route-step ${i === step ? "active" : i < step ? "done" : ""}`}><span>{i < step ? <Check size={12}/> : String(i + 1).padStart(2, "0")}</span><label>{item.kicker.split(" / ")[1]}</label></div>)}</div></aside><section className="question-panel"><div className="question-kicker">{q.kicker}</div><h1>{q.title}</h1><p className="question-subtitle">{q.subtitle}</p><div className="options-list">{q.options.map((option, i) => <button key={`${q.id}-${option.value}-${i}`} className={`option-row ${answers[q.id] === option.value ? "selected" : ""}`} onClick={() => choose(option.value)}><span className="option-number">{String.fromCharCode(65 + i)}</span><span className="option-copy"><strong>{option.label}</strong>{option.note && <small>{option.note}</small>}</span><ArrowRight size={17}/></button>)}</div><div className="question-foot"><span><LockKeyhole size={13}/> Your answers stay in this browser</span><span>{Object.keys(answers).length} answered</span></div></section></div></main>;
}

function ModelCard({ model, index, answers }: { model: ModelOption; index: number; answers: AnswerMap }) { const reasons = [answers.task && model.fitSignals.includes(answers.task) ? `fits your ${answers.task} route` : null, answers.hardware && model.fitSignals.includes(answers.hardware) ? `matches your hardware tier` : null, answers.privacy === "local-first" && model.localCloud.includes("Local") ? "keeps inference close to home" : null, answers.censorship === "unrestricted" && model.isLessMainstream ? "keeps an open-exploration path visible" : null].filter(Boolean); return <article className={`tool-card model-card ${index === 0 ? "featured" : "plum"}`}><div className="tool-top"><div><span className="match-label">{index === 0 ? "Best model starting point" : model.isLessMainstream ? "Less-mainstream route" : "Useful alternative"}</span><h3>{model.name}</h3><span className="tool-type">{model.type}</span></div><span className="fit-score">{Math.max(60, Math.min(98, 66 + scoreModel(model, answers) * 2))}% <small>fit</small></span></div><p className="tool-desc">{model.description}</p><div className="tag-row">{model.tags.map(tag => <span key={tag}>{tag}</span>)}</div><div className="why-strip"><Sparkles size={14}/><span><b>Why it surfaced:</b> {reasons.length ? reasons.join("; ") : "it keeps a distinct path visible in this model set."}</span></div><div className="tool-details model-details"><div><span>Hardware</span><b>{model.hardwareRequirement.vramTier}</b></div><div><span>Where</span><b>{model.localCloud}</b></div><div><span>Posture</span><b>{model.censorshipPosture}</b></div><div><span>License</span><b>{model.license}</b></div><div><span>Cost</span><b>{model.cost}</b></div><div><span>Verified</span><b>{model.verifiedOn}</b></div></div><a className="tool-cta" href={model.sourceUrl} target="_blank" rel="noreferrer">Read the model source <ExternalLink size={14}/></a></article>; }

export default function Home() { const [mode, setMode] = useState<"landing" | "quiz" | "results" | "map" | "modelFinder">("landing"); const [answers, setAnswers] = useState<AnswerMap>({}); const [selectedTool, setSelectedTool] = useState<CatalogOption | null>(null); if (mode === "quiz") return <Quiz onFinish={(a) => { setAnswers(a); setMode("results"); }} onBack={() => setMode("landing")} />; if (mode === "results") return <Results answers={answers} onRestart={() => { setAnswers({}); setMode("landing"); }} onBackToQuiz={() => setMode("quiz")} onFindModel={(tool) => { setSelectedTool(tool); setMode("modelFinder"); }} />; if (mode === "modelFinder" && selectedTool) return <ModelFinder tool={selectedTool} onBack={() => setMode("results")} onHome={() => { setSelectedTool(null); setAnswers({}); setMode("landing"); }} />; if (mode === "map") return <MapView onBack={() => setMode("landing")} onStart={() => setMode("quiz")} />; return <Landing onStart={() => setMode("quiz")} onMap={() => setMode("map")} />; }

function MapView({ onBack, onStart }: { onBack: () => void; onStart: () => void }) { return <main className="map-shell"><header className="topbar container"><button className="back-link" onClick={onBack}><ArrowLeft size={16}/> Back to atlas</button><Brand/><ThemeControl/><button className="primary-button compact" onClick={onStart}>Find my route <ArrowRight size={15}/></button></header><section className="map-page container"><div className="eyebrow"><span className="eyebrow-dot"/> A tiny orientation tour</div><h1>Four ways an agent<br/><em>can show up.</em></h1><p className="map-lede">Think of these as shapes, not product categories. Most tools blend two or three — the point is to notice what kind of relationship you’re actually looking for.</p><div className="big-map"><div className="big-map-line l1"/><div className="big-map-line l2"/><div className="big-map-line l3"/><div className="big-map-center"><Compass size={36}/><span>your<br/>use case</span></div><div className="big-map-node n1"><span>01</span><b>Home base</b><small>{catalog.options.filter(item => item.pattern === "home-base").length} paths</small></div><div className="big-map-node n2"><span>02</span><b>Workbench</b><small>{catalog.options.filter(item => item.pattern === "workbench").length} paths</small></div><div className="big-map-node n3"><span>03</span><b>Specialist crew</b><small>{catalog.options.filter(item => item.pattern === "specialist-crew").length} paths</small></div><div className="big-map-node n4"><span>04</span><b>Local layer</b><small>{catalog.options.filter(item => item.pattern === "local-layer").length} paths</small></div></div><div className="map-notes"><div><span>FIELD NOTE 01</span><p>Start with the environment where the work already lives.</p></div><div><span>FIELD NOTE 02</span><p>Autonomy is a dial, not a binary. You can add guardrails.</p></div><div><span>FIELD NOTE 03</span><p>Last updated {catalog.lastUpdatedLabel}; every source link lives in the catalog JSON.</p></div></div></section></main>; }
