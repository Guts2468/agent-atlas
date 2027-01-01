import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../contexts/ThemeContext";
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, Compass, ExternalLink,
  GitBranch, Layers3, LockKeyhole, Map, Menu, Network, RotateCcw,
  Sparkles, SlidersHorizontal, Terminal, WandSparkles, Share2, Copy, MessageSquare, Table2, ArrowUpDown, Filter
} from "lucide-react";
import catalog from "../data/agent-catalog.json";
import modelCatalog from "../data/model-catalog.json";

type Option = { label: string; value: string; note?: string };
type Question = { id: string; kicker: string; title: string; subtitle: string; options: Option[] };
type AnswerMap = Record<string, string>;
type CatalogOption = typeof catalog.options[number];
type ModelOption = typeof modelCatalog.options[number];
type Mode = "landing" | "quiz" | "results" | "map" | "modelFinder" | "compare";
type ScoreComponents = { matchedSignals: number; questionMatches: number; questionHits: string[]; patternBonus: number; curiosityBonus: number; constraintAdjustment: number; statusAdjustment: number; total: number };

const patternOrder = ["home-base", "workbench", "specialist-crew", "local-layer"];

function encodeShare(value: unknown) {
  const bytes = encodeURIComponent(JSON.stringify(value));
  return btoa(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeShare<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
    return JSON.parse(decodeURIComponent(atob(padded))) as T;
  } catch { return null; }
}

const legacyAnswerAliases: Record<string, Record<string, string>> = {
  goal: { automation: "h-intent-automation", build: "h-intent-build", thinking: "h-intent-thinking", explore: "h-intent-explore" },
  tasks: { short: "h-work-short", long: "h-work-long", background: "h-work-background", mix: "h-work-mix" },
  comfort: { "no-code": "h-setup-no-code", "light-code": "h-setup-light-code", code: "h-setup-code", "deep-code": "h-setup-deep-code" },
  autonomy: { copilot: "h-autonomy-copilot", supervised: "h-autonomy-supervised", autonomous: "h-autonomy-autonomous", tunable: "h-autonomy-tunable" },
  data: { hosted: "h-data-hosted", private: "h-data-private", local: "h-data-local", hybrid: "h-data-hybrid" },
  integrations: { browser: "h-connect-browser", dev: "h-connect-dev", api: "h-connect-api", blank: "h-connect-blank" },
  collab: { solo: "h-collab-solo", "small-team": "h-collab-small-team", team: "h-collab-team", platform: "h-collab-platform" },
  budget: { free: "h-budget-free", small: "h-budget-small", paid: "h-budget-paid", total: "h-budget-total" },
  shape: { home: "h-shape-home", workbench: "h-shape-workbench", crew: "h-shape-crew", network: "h-shape-network" },
  experiment: { proven: "h-curiosity-proven", curious: "h-curiosity-curious", unusual: "h-curiosity-unusual", surprise: "h-curiosity-surprise" },
  next: { step: "h-next-step", compare: "h-next-compare", setup: "h-next-setup", map: "h-next-map" },
  joy: { "model-rabbit-hole": "h-joy-model-rabbit-hole", "show-media": "h-joy-creative-media", roleplay: "h-joy-roleplay", "agent-rabbit-hole": "h-joy-agent-rabbit-hole" },
  rabbit: { "model-rabbit-hole": "h-rabbit-model-cards", "terminal-rabbit-hole": "h-rabbit-terminal-rabbit-hole", "show-workflow": "h-rabbit-workflows", "show-media": "h-rabbit-creative-media" },
  show: { "show-model": "h-show-model", "show-media": "h-show-creative-media", "show-agent": "h-show-agent", "show-workflow": "h-show-workflow" },
  edge: { "edge-mainstream": "h-edge-mainstream", "edge-open-models": "h-edge-open-models", "local-curiosity": "h-edge-local-curiosity" },
  hardware: { "no-gpu": "m-hardware-no-gpu", "ram-only": "m-hardware-ram-only", "vram-8": "m-hardware-vram-8", "vram-12": "m-hardware-vram-12", "vram-24": "m-hardware-vram-24", "vram-48": "m-hardware-vram-48" },
  privacy: { "local-first": "m-privacy-local-first", hybrid: "m-privacy-hybrid", "cloud-fine": "m-privacy-cloud" },
  task: { chat: "m-task-chat", code: "m-task-code", images: "m-task-images", video: "m-task-video", automation: "m-task-automation" },
  censorship: { unrestricted: "m-posture-unrestricted", balanced: "m-posture-balanced", "provider-policy": "m-posture-provider" },
  setup: { easy: "m-setup-easy", "some-tuning": "m-setup-some-tuning", deep: "m-setup-deep" },
};

function cleanAnswers(raw: unknown, source: Question[]): AnswerMap {
  if (!raw || typeof raw !== "object") return {};
  const allowed = new globalThis.Map(source.map((question) => [question.id, new Set(question.options.map((option) => option.value))]));
  return Object.entries(raw as Record<string, unknown>).reduce<AnswerMap>((clean, [id, value]) => {
    if (typeof value === "string") {
      const normalized = legacyAnswerAliases[id]?.[value] ?? value;
      if (allowed.get(id)?.has(normalized)) clean[id] = normalized;
    }
    return clean;
  }, {});
}

function readShareState() {
  if (typeof window === "undefined") return { mode: "landing" as Mode, answers: {}, modelAnswers: {}, selectedTool: null };
  const url = new URL(window.location.href);
  const rawAnswers = decodeShare<Record<string, unknown>>(url.searchParams.get("a"));
  const rawModelAnswers = decodeShare<Record<string, unknown>>(url.searchParams.get("m"));
  const answers = cleanAnswers(rawAnswers, questions);
  const modelAnswers = cleanAnswers(rawModelAnswers, modelQuestions);
  const selectedTool = catalog.options.find((tool) => tool.id === url.searchParams.get("h")) ?? null;
  const requested = url.searchParams.get("view");
  const mode: Mode = requested === "compare" ? "compare" : requested === "model" && selectedTool && Object.keys(modelAnswers).length === modelQuestions.length ? "modelFinder" : Object.keys(answers).length ? "results" : "landing";
  const clean = new URL(url);
  for (const key of [...clean.searchParams.keys()]) if (!["view", "a", "m", "h"].includes(key)) clean.searchParams.delete(key);
  if (!answers || !Object.keys(answers).length) clean.searchParams.delete("a");
  if (!modelAnswers || !Object.keys(modelAnswers).length) clean.searchParams.delete("m");
  if (!selectedTool) clean.searchParams.delete("h");
  if (mode === "landing") clean.searchParams.delete("view");
  window.history.replaceState({}, "", `${clean.pathname}${clean.search}${clean.hash}`);
  return { mode, answers, modelAnswers, selectedTool };
}

function buildShareUrl(view: "results" | "model", answers: AnswerMap, modelAnswers: AnswerMap = {}, selectedTool?: CatalogOption | null) {
  const url = new URL(window.location.href);
  url.search = "";
  url.searchParams.set("view", view);
  url.searchParams.set("a", encodeShare(answers));
  if (Object.keys(modelAnswers).length) url.searchParams.set("m", encodeShare(modelAnswers));
  if (selectedTool) url.searchParams.set("h", selectedTool.id);
  return url.toString();
}

function persistShareUrl(view: "results" | "model", answers: AnswerMap, modelAnswers: AnswerMap = {}, selectedTool?: CatalogOption | null) {
  if (typeof window === "undefined") return;
  const url = buildShareUrl(view, answers, modelAnswers, selectedTool);
  window.history.replaceState({}, "", url);
}

const toolQuestionWeights: Record<string, number> = { goal: 3, tasks: 2, comfort: 5, autonomy: 2, data: 5, integrations: 2, collab: 2, budget: 5, shape: 2, experiment: 2, next: 1, joy: 3, rabbit: 2, show: 2, edge: 3 };
const modelQuestionWeights: Record<string, number> = { hardware: 10, privacy: 5, task: 5, censorship: 5, budget: 4, setup: 3 };
const setupRank = (value: string) => /high|deep/i.test(value) ? 3 : /medium/i.test(value) ? 2 : 1;
const isHostedOnly = (tool: CatalogOption) => /^cloud$/i.test(tool.localCloud) || /vendor-hosted/i.test(tool.privacyControl);
const isLocalOnly = (tool: CatalogOption) => /^(local|local-first|self-hosted)$/i.test(tool.localCloud) || /^local-first/i.test(tool.localCloud);
const isPaidOnly = (tool: CatalogOption) => !/(free|open|apache|mit|agpl|gpl|public|community)/i.test(tool.cost) && /(paid|subscription|enterprise|\$)/i.test(tool.cost);
function scoreToolComponents(tool: CatalogOption, answers: AnswerMap): ScoreComponents {
  const questionHits = questions.filter(q => Boolean(answers[q.id]) && tool.fitSignals.includes(answers[q.id])).map(q => q.id);
  const questionMatches = questionHits.reduce((n,id) => n + (toolQuestionWeights[id] ?? 1), 0);
  const patternBonus = (answers.shape === "h-shape-home" && tool.pattern === "home-base") || (answers.shape === "h-shape-workbench" && tool.pattern === "workbench") || (answers.shape === "h-shape-crew" && tool.pattern === "specialist-crew") || (answers.shape === "h-shape-network" && tool.pattern === "local-layer") ? 2 : 0;
  const curiosityBonus = (answers.experiment === "h-curiosity-unusual" || answers.experiment === "h-curiosity-surprise") && (tool.fitSignals.includes("h-joy-model-rabbit-hole") || tool.fitSignals.includes("h-edge-lower-refusal") || tool.fitSignals.includes("h-edge-open-models")) ? 2 : 0;
  let constraintAdjustment = 0;
  if (answers.comfort === "h-setup-no-code" && setupRank(tool.setupDifficulty) >= 3) constraintAdjustment -= 10;
  if (answers.comfort === "h-setup-no-code" && setupRank(tool.setupDifficulty) === 1 && isHostedOnly(tool)) constraintAdjustment += 3;
  if (answers.data === "h-data-local" && isHostedOnly(tool)) constraintAdjustment -= 12;
  if (answers.data === "h-data-hosted" && isLocalOnly(tool)) constraintAdjustment -= 8;
  if (answers.data === "h-data-hosted" && isHostedOnly(tool) && setupRank(tool.setupDifficulty) === 1) constraintAdjustment += 3;
  if (answers.budget === "h-budget-free" && isPaidOnly(tool)) constraintAdjustment -= 8;
  if (answers.goal === "h-intent-build" && tool.fitSignals.includes("h-joy-creative-media") && !tool.fitSignals.includes("h-intent-build")) constraintAdjustment -= 25;
  const statusAdjustment = tool.status === "active" || tool.status === "active-technique" ? 0 : -12;
  return { matchedSignals: questionMatches, questionMatches, questionHits, patternBonus, curiosityBonus, constraintAdjustment, statusAdjustment, total: questionMatches + patternBonus + curiosityBonus + constraintAdjustment + statusAdjustment };
}
function scoreTool(tool: CatalogOption, answers: AnswerMap) { return scoreToolComponents(tool, answers).total; }

function rankTools(answers: AnswerMap) { return [...catalog.options].sort((a,b) => { const score=scoreTool(b,answers)-scoreTool(a,answers); return score || patternOrder.indexOf(a.pattern)-patternOrder.indexOf(b.pattern) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id); }); }

function shortlistTools(ranked: CatalogOption[], answers: AnswerMap) {
  const active = ranked.filter(tool => tool.status === "active" || tool.status === "active-technique");
  if (!active.length) return [];
  const bestScore = scoreTool(active[0], answers);
  const relevanceThreshold = Math.max(10, bestScore - 10);
  const eligible = (tool: CatalogOption) => {
    if (scoreTool(tool, answers) < relevanceThreshold) return false;
    if (answers.comfort === "h-setup-no-code" && setupRank(tool.setupDifficulty) >= 3) return false;
    if (answers.data === "h-data-local" && isHostedOnly(tool)) return false;
    if (answers.data === "h-data-hosted" && isLocalOnly(tool)) return false;
    if (answers.budget === "h-budget-free" && isPaidOnly(tool)) return false;
    if (answers.goal === "h-intent-build" && tool.fitSignals.includes("h-joy-creative-media") && !tool.fitSignals.includes("h-intent-build")) return false;
    return true;
  };
  // Relevance and score order come first. Different patterns can appear when
  // they independently clear the relevance band; pattern diversity never
  // displaces a stronger fit and never pads the shortlist.
  return active.filter(eligible).slice(0, 3);
}

function categoryCounts(answers: AnswerMap) {
  return questions.reduce<Record<string, number>>((counts, question) => {
    const category = question.kicker.split(" / ")[1];
    if (answers[question.id]) counts[category] = (counts[category] ?? 0) + 1;
    return counts;
  }, {});
}

function feedbackUrl(topOption: { name: string; id: string }, shown: Array<{ name: string; id: string }>, answers: AnswerMap) {
  const title = `Result feedback: ${topOption.name}`;
  const body = [
    "## Agent Atlas result feedback",
    `Options shown: ${shown.map((option) => option.id).join(", ")}`,
    `Questionnaire category counts: ${JSON.stringify(categoryCounts(answers))}`,
    `Catalog version: ${catalog.version} (${catalog.lastUpdatedLabel})`,
    "",
    "What felt right or wrong about this route?",
  ].join("\n");
  return `https://github.com/Guts2468/agent-atlas/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

function VersionLine() { return <span className="version-line">catalog v{catalog.version} · models v{modelCatalog.version} · verified {modelCatalog.lastUpdated}</span>; }

const questions: Question[] = [
  { id: "goal", kicker: "Waypoint 01 / intent", title: "What are you hoping an agent helps you do?", subtitle: "Pick the closest starting point. You can be more than one kind of person.", options: [
    { label: "Make me faster at repeatable work", value: "h-intent-automation", note: "Ops, research, inboxes, handoffs" }, { label: "Help me build and ship things", value: "h-intent-build", note: "Code, prototypes, products" }, { label: "Think alongside me", value: "h-intent-thinking", note: "Writing, planning, decisions" }, { label: "Explore what’s possible", value: "h-intent-explore", note: "Experiments, weird workflows" },
  ]},
  { id: "tasks", kicker: "Waypoint 02 / workload", title: "Which kind of work shows up most?", subtitle: "This helps us distinguish a chat app from a system that can take a route for you.", options: [
    { label: "Short, focused tasks", value: "h-work-short" }, { label: "Multi-step projects", value: "h-work-long" }, { label: "Ongoing background work", value: "h-work-background" }, { label: "A mix — I want flexibility", value: "h-work-mix" },
  ]},
  { id: "comfort", kicker: "Waypoint 03 / comfort", title: "How technical do you want the setup to feel?", subtitle: "No wrong answer. The best tool is the one you’ll actually use next week.", options: [
    { label: "Open it and go", value: "h-setup-no-code" }, { label: "Some settings are fine", value: "h-setup-light-code" }, { label: "I like terminals and config", value: "h-setup-code" }, { label: "I want to build the system", value: "h-setup-deep-code" },
  ]},
  { id: "autonomy", kicker: "Waypoint 04 / autonomy", title: "How much should the agent do without asking?", subtitle: "Think of this as the size of the agent’s steering wheel.", options: [
    { label: "Stay beside me", value: "h-autonomy-copilot" }, { label: "Handle a step, then check in", value: "h-autonomy-supervised" }, { label: "Run a whole workflow", value: "h-autonomy-autonomous" }, { label: "Let me tune the boundary", value: "h-autonomy-tunable" },
  ]},
  { id: "data", kicker: "Waypoint 05 / privacy", title: "Where should your work and context live?", subtitle: "We’ll show options from hosted-first to local-first.", options: [
    { label: "I’m happy with hosted tools", value: "h-data-hosted" }, { label: "A private workspace is important", value: "h-data-private" }, { label: "Local / self-hosted by default", value: "h-data-local" }, { label: "Different answer for different work", value: "h-data-hybrid" },
  ]},
  { id: "integrations", kicker: "Waypoint 06 / connective tissue", title: "What should your agent be able to reach?", subtitle: "Pick the world it needs to move through.", options: [
    { label: "Browser, email, and documents", value: "h-connect-browser" }, { label: "Code, files, and a terminal", value: "h-connect-dev" }, { label: "APIs, databases, and internal tools", value: "h-connect-api" }, { label: "Mostly a blank canvas", value: "h-connect-blank" },
  ]},
  { id: "collab", kicker: "Waypoint 07 / team shape", title: "Who is this route for?", subtitle: "Different collaboration patterns call for different surfaces.", options: [
    { label: "Just me", value: "h-collab-solo" }, { label: "Me + a few collaborators", value: "h-collab-small-team" }, { label: "A larger team with shared standards", value: "h-collab-team" }, { label: "I’m designing for other people", value: "h-collab-platform" },
  ]},
  { id: "budget", kicker: "Waypoint 08 / reality check", title: "What kind of budget feels right for now?", subtitle: "We’ll include free and paid paths where they genuinely fit.", options: [
    { label: "Free / open source first", value: "h-budget-free" }, { label: "A small monthly tool budget", value: "h-budget-small" }, { label: "I’ll pay for leverage", value: "h-budget-paid" }, { label: "I’m comparing total cost", value: "h-budget-total" },
  ]},
  { id: "shape", kicker: "Waypoint 09 / workflow shape", title: "Which picture feels closest to your ideal?", subtitle: "Don’t overthink it — choose the shape you’d like to inhabit.", options: [
    { label: "One calm home base", value: "h-shape-home" }, { label: "A workbench with tools", value: "h-shape-workbench" }, { label: "A small team of specialists", value: "h-shape-crew" }, { label: "A network I can orchestrate", value: "h-shape-network" },
  ]},
  { id: "experiment", kicker: "Waypoint 10 / curiosity", title: "How much do you want to experiment?", subtitle: "Your results will include at least one path outside the obvious shortlist.", options: [
    { label: "Give me the proven path", value: "h-curiosity-proven" }, { label: "Show me one interesting alternative", value: "h-curiosity-curious" }, { label: "I want the unusual stuff", value: "h-curiosity-unusual" }, { label: "Surprise me", value: "h-curiosity-surprise" },
  ]},
  { id: "next", kicker: "Waypoint 11 / next move", title: "What would make a recommendation feel useful?", subtitle: "This shapes the explanation you’ll get at the end.", options: [
    { label: "A clear first step", value: "h-next-step" }, { label: "A comparison I can share", value: "h-next-compare" }, { label: "A setup path with guardrails", value: "h-next-setup" }, { label: "A map of the whole landscape", value: "h-next-map" },
  ]},
  { id: "joy", kicker: "Waypoint 12 / the fun part", title: "When you want a challenge or something fun on your computer, what sounds appealing?", subtitle: "This is where the less-obvious routes can find you.", options: [
    { label: "Scroll through new models and try strange ones", value: "h-joy-model-rabbit-hole", note: "Hugging Face, Ollama, Unsloth" }, { label: "Make a small image, animation, or video", value: "h-joy-creative-media", note: "ComfyUI, Forge, Wan, OpenFilm" }, { label: "Build a character, world, or ongoing story", value: "h-joy-roleplay", note: "SillyTavern, KoboldCpp, local models" }, { label: "Make an agent that actually does things", value: "h-joy-agent-rabbit-hole", note: "OpenClaw, Hermes, Agent Zero" },
  ]},
  { id: "rabbit", kicker: "Waypoint 13 / rabbit hole", title: "Which kind of rabbit hole would you happily lose an afternoon in?", subtitle: "You do not need a work reason for the thing you enjoy learning.", options: [
    { label: "Model cards, checkpoints, and benchmarks", value: "h-rabbit-model-cards" }, { label: "Terminals, repos, and tiny command-line tools", value: "h-rabbit-terminal-rabbit-hole" }, { label: "Workflows, nodes, and connected systems", value: "h-rabbit-workflows" }, { label: "Editing, images, and moving pictures", value: "h-rabbit-creative-media" },
  ]},
  { id: "show", kicker: "Waypoint 14 / show and tell", title: "What would you most like to show a friend?", subtitle: "Your answer points toward a capability, not a job title.", options: [
    { label: "A model running privately on my laptop", value: "h-show-model" }, { label: "A short image or video I made", value: "h-show-creative-media" }, { label: "An agent completing a real task", value: "h-show-agent" }, { label: "A workflow I can draw and explain", value: "h-show-workflow" },
  ]},
  { id: "edge", kicker: "Waypoint 15 / edge of the map", title: "How close do you want to travel to the edge of the map?", subtitle: "We’ll keep the path legible, even when the options get unusual.", options: [
    { label: "Keep me on the proven path", value: "h-edge-mainstream" }, { label: "Show me open models and local control", value: "h-edge-open-models" }, { label: "Show me lower-refusal and behavior-editing research", value: "h-edge-lower-refusal" }, { label: "Give me one weird, delightful detour", value: "h-edge-local-curiosity" },
  ]},
];

const modelQuestions: Question[] = [
  { id: "hardware", kicker: "Model route 01 / hardware", title: "What can the model actually run on?", subtitle: "A practical constraint is more useful than a benchmark number.", options: [
    { label: "No GPU — cloud-only is fine", value: "m-hardware-no-gpu" }, { label: "RAM-only or CPU-friendly", value: "m-hardware-ram-only" }, { label: "About 8 GB of VRAM", value: "m-hardware-vram-8" }, { label: "About 12 GB of VRAM", value: "m-hardware-vram-12" }, { label: "24 GB class", value: "m-hardware-vram-24" }, { label: "48 GB or more", value: "m-hardware-vram-48" },
  ]},
  { id: "privacy", kicker: "Model route 02 / privacy", title: "Where should inference happen?", subtitle: "Local control, a deliberate hybrid, or the convenience of a hosted API.", options: [
    { label: "Local-first", value: "m-privacy-local-first" }, { label: "Hybrid is sensible", value: "m-privacy-hybrid" }, { label: "Cloud is fine", value: "m-privacy-cloud" },
  ]},
  { id: "task", kicker: "Model route 03 / task", title: "What should this model help you make?", subtitle: "The model family matters as much as the harness around it.", options: [
    { label: "Chat and reasoning", value: "m-task-chat" }, { label: "Code and terminal work", value: "m-task-code" }, { label: "Images", value: "m-task-images" }, { label: "Video", value: "m-task-video" }, { label: "Automation, search, and retrieval", value: "m-task-automation" },
  ]},
  { id: "censorship", kicker: "Model route 04 / posture", title: "How much provider policy should shape the route?", subtitle: "This is about control and behavior, not a promise about outputs.", options: [
    { label: "I want lower-refusal / open exploration", value: "m-posture-unrestricted" }, { label: "Balanced is fine", value: "m-posture-balanced" }, { label: "Provider-policy is acceptable", value: "m-posture-provider" },
  ]},
  { id: "budget", kicker: "Model route 05 / budget", title: "What kind of cost feels right?", subtitle: "Include the cost of hardware, hosting, and your own time.", options: [
    { label: "Free / open weights first", value: "m-budget-free" }, { label: "A small budget", value: "m-budget-small" }, { label: "Paid for leverage", value: "m-budget-paid" },
  ]},
  { id: "setup", kicker: "Model route 06 / rabbit hole", title: "How much setup do you want to own?", subtitle: "The right model is the one whose setup you will actually finish.", options: [
    { label: "Easy and ready to use", value: "m-setup-easy" }, { label: "Some tuning is welcome", value: "m-setup-some-tuning" }, { label: "I like deep model rabbit holes", value: "m-setup-deep" },
  ]},
];

function modelHardwareRank(model: ModelOption) { const text = `${model.hardwareRequirement.vramTier} ${model.hardwareRequirement.notes ?? ""}`.toLowerCase(); if (model.localCloud.toLowerCase().includes("cloud") || text.includes("cloud-only") || text.includes("none locally")) return 0; if (text.includes("4–8") || text.includes("8–12") || text.includes("8–16")) return 8; if (text.includes("12–16")) return 12; if (text.includes("16–24") || text.includes("24 gb")) return 24; return 48; }
function scoreModelComponents(model: ModelOption, answers: AnswerMap) {
  const questionHits = modelQuestions.filter(q => Boolean(answers[q.id]) && model.fitSignals.includes(answers[q.id])).map(q => q.id);
  const questionMatches = questionHits.reduce((n,id) => n + (modelQuestionWeights[id] ?? 1), 0);
  const available = modelHardwareRank(model); const requested = answers.hardware;
  let hardwareConstraint = requested === "m-hardware-no-gpu" ? (available === 0 ? 12 : -35) : requested === "m-hardware-ram-only" ? (available <= 8 ? 10 : -25) : requested === "m-hardware-vram-8" ? (available <= 8 ? 10 : -25) : requested === "m-hardware-vram-12" ? (available <= 12 ? 10 : -25) : requested === "m-hardware-vram-24" ? (available <= 24 ? 10 : -15) : 10;
  let constraintAdjustment = hardwareConstraint;
  if (answers.privacy === "m-privacy-local-first" && model.localCloud.toLowerCase().includes("cloud") && available === 0) constraintAdjustment -= 12;
  if (answers.privacy === "m-privacy-cloud" && model.localCloud.toLowerCase().includes("local") && !model.localCloud.toLowerCase().includes("cloud")) constraintAdjustment -= 8;
  if (answers.budget === "m-budget-free" && /usage-priced|paid api|prepaid/i.test(model.cost)) constraintAdjustment -= 8;
  if (answers.task === "m-task-code" && !model.fitSignals.includes("m-task-code")) constraintAdjustment -= 18;
  if (answers.task === "m-task-video" && !model.fitSignals.includes("m-task-video")) constraintAdjustment -= 18;
  if (answers.task === "m-task-images" && !model.fitSignals.includes("m-task-images")) constraintAdjustment -= 12;
  if (answers.task === "m-task-automation" && !model.fitSignals.includes("m-task-automation")) constraintAdjustment -= 12;
  return { questionMatches, questionHits, hardwareConstraint, constraintAdjustment, total: questionMatches + constraintAdjustment };
}
function scoreModel(model: ModelOption, answers: AnswerMap) { return scoreModelComponents(model, answers).total; }

function colorForPattern(pattern: string) { return pattern === "home-base" ? "cobalt" : pattern === "workbench" ? "vermilion" : pattern === "specialist-crew" ? "plum" : "mint"; }
function relativeFit(score: number, topScore: number) { return topScore <= 0 ? (score === topScore ? 100 : 0) : Math.round((score / topScore) * 100); }
function answerText(id: string, answers: AnswerMap, source: Question[]) { const question = source.find(item => item.id === id); return question?.options.find(option => option.value === answers[id])?.label ?? answers[id]; }
function matchedAnswerReasons(tool: CatalogOption, answers: AnswerMap) { return scoreToolComponents(tool, answers).questionHits.map(id => `${questions.find(question => question.id === id)?.kicker.split(" / ")[1] ?? id}: “${answerText(id, answers, questions)}”`); }
function toolConstraintReasons(tool: CatalogOption, answers: AnswerMap) { const reasons: string[] = []; if (answers.comfort === "h-setup-no-code" && setupRank(tool.setupDifficulty) === 1) reasons.push("keeps setup easy"); if (answers.data === "h-data-local" && !isHostedOnly(tool)) reasons.push("respects your local-first preference"); if (answers.data === "h-data-hosted" && isHostedOnly(tool)) reasons.push("matches your hosted preference"); if (answers.budget === "h-budget-free" && !isPaidOnly(tool)) reasons.push("fits your free/open-source budget"); if (answers.goal === "h-intent-build" && tool.fitSignals.includes("h-intent-build")) reasons.push("supports building and shipping"); return reasons; }
function harnessWhy(tool: CatalogOption, answers: AnswerMap) { const matched = matchedAnswerReasons(tool, answers); const constraints = toolConstraintReasons(tool, answers); const primary = matched.length ? `Matches your ${matched.join("; ")}.` : "It remains a relevant route for your answers."; const guardrails = constraints.length ? ` ${constraints.join("; ")}.` : ""; return `${primary}${guardrails} ${tool.why}`; }
function modelWhy(model: ModelOption, answers: AnswerMap) { const matched = modelQuestions.filter(question => Boolean(answers[question.id]) && model.fitSignals.includes(answers[question.id])).map(question => `${question.kicker.split(" / ")[1]}: “${answerText(question.id, answers, modelQuestions)}”`); const constraints: string[] = []; if (answers.hardware && model.fitSignals.includes(answers.hardware)) constraints.push("matches your hardware tier"); if (answers.privacy === "m-privacy-local-first" && model.localCloud.includes("Local")) constraints.push("keeps inference local"); if (answers.task && model.fitSignals.includes(answers.task)) constraints.push(`fits your ${answerText("task", answers, modelQuestions).toLowerCase()} task`); if (answers.censorship === "m-posture-unrestricted" && model.isLessMainstream) constraints.push("keeps an open-exploration path visible"); const primary = matched.length ? `Matches your ${matched.join("; ")}.` : "It remains a distinct model route for your answers."; return `${primary}${constraints.length ? ` ${constraints.join("; ")}.` : ""} ${model.description}`; }
function quickstartText(tool: CatalogOption) { return tool.quickstartCommand ?? tool.setupSourceNote ?? `Use the official ${tool.installMethod} path from ${tool.officialHomepage}.`; }
function TinyExperiment({ tool, onClose }: { tool: CatalogOption; onClose: () => void }) {
  const source = tool.quickstartSourceUrl ?? tool.docsUrl;
  const hasCommand = Boolean(tool.quickstartCommand);
  return <aside className="experiment-panel" aria-label={`Tiny experiment for ${tool.name}`}><div><div className="eyebrow">One small real action</div><h3>Start with {tool.name}.</h3><p>{hasCommand ? "Run the official quickstart below, then confirm that the tool opens or responds. Stop there: the goal is a working first loop, not a full project." : "Open the official setup guide and complete its first documented setup action. Stop once the tool is ready for its first task."}</p><div className="quickstart-strip"><span>{hasCommand ? "Official quickstart" : "Official setup guide"}</span>{hasCommand ? <code>{tool.quickstartCommand}</code> : <a href={tool.docsUrl} target="_blank" rel="noreferrer">Open the official docs <ExternalLink size={11}/></a>}</div><div className="experiment-actions"><a className="primary-button compact" href={source} target="_blank" rel="noreferrer">Open official source <ExternalLink size={14}/></a><button className="secondary-button compact" onClick={onClose}>Close</button></div></div></aside>;
}
function Brand() { return <div className="brand"><span className="brand-mark"><Compass size={18} strokeWidth={1.8} /></span><span>AGENT ATLAS</span></div>; }
function ThemeControl() { const { theme, setTheme } = useTheme(); return <label className="theme-control" title="Choose light, dark, or system theme"><span>Theme</span><select aria-label="Theme" value={theme} onChange={(event) => setTheme(event.target.value as "light" | "dark" | "system")}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>; }

function Landing({ onStart, onMap, onCompare }: { onStart: () => void; onMap: () => void; onCompare: () => void }) {
  return <main className="landing-shell"><header className="topbar"><Brand /><nav><a href="#how">How it works</a><a href="#patterns">Agent patterns</a><a href="#roll-your-own">Roll your own</a><button className="text-button" onClick={onCompare}><Table2 size={15}/> Full table</button><button className="text-button" onClick={onMap}>Explore the map <ArrowRight size={15}/></button></nav><ThemeControl/><button className="mobile-menu"><Menu size={20}/></button></header><section className="hero container"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> A field guide for the agent era</div><h1>Find your best<br/><em>next move.</em></h1><p className="hero-lede">Not every problem needs an agent. Not every agent lives in a chat window. Answer easy questions about how you work <em>and what you enjoy</em> to uncover a handful of paths that fit.</p><div className="hero-actions"><button className="primary-button" onClick={onStart}>Start the route <ArrowRight size={17}/></button><button className="secondary-button" onClick={onMap}><Map size={16}/> See the landscape</button></div><div className="hero-note"><span>15 waypoints</span><span className="note-separator">·</span><span>{catalog.options.length} options</span><span className="note-separator">·</span><span>Updated {catalog.lastUpdatedLabel}</span></div></div><div className="hero-map" aria-label="Illustrated map of agent pathways"><div className="map-stamp">FIELD<br/>NOTE<br/><b>001</b></div><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="map-node node-a"><Terminal size={16}/><span>local</span></div><div className="map-node node-b"><Sparkles size={16}/><span>thinking</span></div><div className="map-node node-c"><Network size={16}/><span>systems</span></div><div className="map-node node-d"><GitBranch size={16}/><span>build</span></div><div className="map-center"><Compass size={38} strokeWidth={1.2}/><span>your<br/>route</span></div><div className="route-line line-one"/><div className="route-line line-two"/><div className="route-line line-three"/></div></section><section className="intro-strip" id="how"><div className="container strip-inner"><div><span className="section-index">01</span><strong>First, we orient.</strong><p>A quick visual tour of the agent landscape — from calm hosted apps to local, multi-agent systems.</p></div><div><span className="section-index">02</span><strong>Then, we ask.</strong><p>Fifteen simple questions about your work, your curiosity, and how much control you want.</p></div><div><span className="section-index">03</span><strong>Finally, options.</strong><p>A varied shortlist from a versioned catalog, with the “why,” the tradeoffs, and a clear first step.</p></div></div></section><section className="patterns container" id="patterns"><div className="section-heading"><div><div className="eyebrow">The landscape, in four shapes</div><h2>Different jobs need<br/><em>different shapes.</em></h2></div><p>Before you pick a product, it helps to notice what kind of relationship you’re reaching for.</p></div><div className="pattern-grid"><PatternCard icon={<Sparkles/>} title="A home base" text="One polished place to think, write, research, and hand off a task." color="cobalt"/><PatternCard icon={<SlidersHorizontal/>} title="A workbench" text="A visible chain of tools, triggers, and agent steps you can tune." color="vermilion"/><PatternCard icon={<GitBranch/>} title="A specialist crew" text="Several focused agents with roles, tasks, and a shared process." color="plum"/><PatternCard icon={<Layers3/>} title="A local layer" text="Your files, models, terminal, and private environment as the agent’s world." color="mint"/></div></section><RollYourOwn/><footer className="site-footer container"><Brand/><span>Made for people who want to see the whole map.</span><VersionLine/></footer></main>;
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

function Quiz({ onFinish, onBack }: { onFinish: (answers: AnswerMap) => void; onBack: () => void }) { const [step, setStep] = useState(0); const [answers, setAnswers] = useState<AnswerMap>({}); const q = questions[step]; const progress = Math.round((step / questions.length) * 100); useEffect(() => { document.querySelector<HTMLHeadingElement>(".question-panel h1")?.focus(); }, [step]); const choose = (value: string) => { const next = { ...answers, [q.id]: value }; setAnswers(next); window.setTimeout(() => step === questions.length - 1 ? onFinish(next) : setStep(step + 1), 180); }; return <main className="quiz-shell"><header className="quiz-top"><button className="back-link" onClick={step === 0 ? onBack : () => setStep(step - 1)}><ArrowLeft size={16}/> {step === 0 ? "Back to atlas" : "Previous"}</button><Brand/><ThemeControl/><span className="quiz-count">{String(step + 1).padStart(2, "0")} / {String(questions.length).padStart(2, "0")}</span></header><div className="progress-track"><div style={{ width: `${Math.max(8, progress)}%` }}/></div><div className="quiz-layout container"><aside className="quiz-aside"><div className="eyebrow">Your route</div><div className="route-stack">{questions.map((item, i) => <div key={item.id} className={`route-step ${i === step ? "active" : i < step ? "done" : ""}`}><span>{i < step ? <Check size={12}/> : String(i + 1).padStart(2, "0")}</span><label>{item.kicker.split(" / ")[1]}</label></div>)}</div><div className="aside-tip"><WandSparkles size={16}/><p>There’s no perfect answer. Your job is just to keep moving.</p></div></aside><section className="question-panel" aria-live="polite"><div className="question-kicker">{q.kicker}</div><h1 tabIndex={-1}>{q.title}</h1><p className="question-subtitle">{q.subtitle}</p><div className="options-list">{q.options.map((option, i) => <button key={`${q.id}-${option.value}-${i}`} className={`option-row ${answers[q.id] === option.value ? "selected" : ""}`} onClick={() => choose(option.value)}><span className="option-number">{String.fromCharCode(65 + i)}</span><span className="option-copy"><strong>{option.label}</strong>{option.note && <small>{option.note}</small>}</span><ArrowRight size={17}/></button>)}</div><div className="question-foot"><span><LockKeyhole size={13}/> Your answers stay in this browser</span><span>{Object.keys(answers).length} answered</span></div></section></div></main>; }

function ShareControls({ url, feedback }: { url: string; feedback: string }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "unavailable">("idle");
  const copy = async () => { try { if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url); else { const input = document.createElement("textarea"); input.value = url; input.style.position = "fixed"; input.style.opacity = "0"; document.body.appendChild(input); input.select(); if (!document.execCommand("copy")) throw new Error("copy unavailable"); input.remove(); } setCopyState("copied"); } catch { setCopyState("unavailable"); } window.setTimeout(() => setCopyState("idle"), 2200); };
  return <div className="share-controls"><button className="secondary-button compact" onClick={() => window.open(url, "_blank", "noopener,noreferrer")}><Share2 size={14}/> Share my result</button><button className="secondary-button compact" onClick={copy}><Copy size={14}/> {copyState === "copied" ? "Copied" : copyState === "unavailable" ? "Copy unavailable" : "Copy link"}</button><a className="feedback-link" href={feedback} target="_blank" rel="noreferrer"><MessageSquare size={14}/> Was this right?</a></div>;
}

function Results({ answers, modelAnswers, onRestart, onBackToQuiz, onFindModel, onCompare }: { answers: AnswerMap; modelAnswers: AnswerMap; onRestart: () => void; onBackToQuiz: () => void; onFindModel: (tool: CatalogOption) => void; onCompare: () => void }) {
  const ranked = useMemo(() => rankTools(answers), [answers]);
  const featured = useMemo(() => shortlistTools(ranked, answers), [ranked, answers]);
  const [experimentOpen, setExperimentOpen] = useState(false);
  const profile = answers.goal === "h-intent-build" ? "the systems-minded builder" : answers.goal === "h-intent-automation" ? "the workflow shaper" : answers.goal === "h-intent-explore" ? "the curious cartographer" : answers.goal === "h-intent-thinking" ? "the thoughtful operator" : "the open-ended experimenter";
  const shareUrl = buildShareUrl("results", answers, modelAnswers);
  return <main className="results-shell"><header className="topbar container"><Brand/><div className="result-actions"><ThemeControl/><button className="text-button" onClick={onCompare}><Table2 size={15}/> Full table</button><button className="text-button" onClick={onBackToQuiz}><SlidersHorizontal size={15}/> Adjust answers</button><button className="icon-button" onClick={onRestart} title="Restart"><RotateCcw size={17}/></button></div></header><section className="results-hero container"><div className="eyebrow"><span className="eyebrow-dot"/> Your field note is ready</div><h1>You’re <em>{profile}.</em></h1><p>There’s no one “best” agent for you — there’s a useful constellation. Start with the route that feels most natural, then borrow pieces from the others.</p><div className="result-stats"><div><b>{catalog.options.length}</b><span>catalog options</span></div><div><b>{Object.keys(answers).length}</b><span>signals considered</span></div><div><b>{catalog.lastUpdatedLabel}</b><span>last updated</span></div></div><ShareControls url={shareUrl} feedback={feedbackUrl(featured[0], featured, answers)}/></section><section className="recommendations container"><div className="recommendation-intro"><div><span className="section-index">02</span><h2>Your shortlist</h2></div><p>Ranked by fit, then intentionally varied so you can see more than one way forward.</p></div><div className="recommendation-grid">{featured.map((tool, index) => <ToolCard key={tool.id} tool={tool} index={index} topScore={scoreTool(featured[0], answers)} answers={answers} onFindModel={() => onFindModel(tool)}/>)}</div></section><section className="next-section container"><div className="next-card"><div><div className="eyebrow">A useful next move</div><h2>Try the smallest version<br/><em>of the route.</em></h2><p>Give your top choice one real task. Not a benchmark. Not a toy prompt. A piece of work you already understand.</p></div><button className="primary-button" onClick={() => setExperimentOpen(true)}>Build a tiny experiment <ArrowRight size={16}/></button></div>{experimentOpen && featured[0] && <TinyExperiment tool={featured[0]} onClose={() => setExperimentOpen(false)}/>}<div className="keep-exploring"><div><span className="section-index">03</span><strong>Keep exploring</strong><p>Want to see beyond your shortlist? The full catalog includes local runtimes, creative tools, gateways, multi-agent frameworks, and less-mainstream research paths.</p></div><div className="trail-links"><button onClick={onCompare}><Table2 size={16}/> See the full table <ArrowRight size={14}/></button><button><Network size={16}/> {catalog.options.filter(item => item.pattern === "specialist-crew").length} specialist-crew options <ArrowRight size={14}/></button><button><Terminal size={16}/> {catalog.options.filter(item => item.pattern === "local-layer").length} local-layer options <ArrowRight size={14}/></button></div></div></section><footer className="site-footer container"><Brand/><span>Options, not verdicts.</span><VersionLine/><button className="text-button" onClick={onRestart}>Start over <ArrowRight size={14}/></button></footer></main>;
}
function ToolCard({ tool, index, topScore, answers, onFindModel }: { tool: CatalogOption; index: number; topScore: number; answers: AnswerMap; onFindModel: () => void }) { const [open, setOpen] = useState(index === 0); const color = colorForPattern(tool.pattern); const label = tool.status === "active" || tool.status === "active-technique" ? (index === 0 ? "Best starting point" : index === 1 ? "Strong alternative" : "Relevant alternative") : "Catalog note"; return <article className={`tool-card ${color} ${index === 0 ? "featured" : ""}`}><div className="tool-top"><div><span className="match-label">{label}</span><h3>{tool.name}</h3><span className="tool-type">{tool.type}</span></div><span className="fit-score">{relativeFit(scoreTool(tool, answers), topScore)}% <small>relative fit</small></span></div><p className="tool-desc">{tool.description}</p><div className="tag-row">{tool.tags.map(tag => <span key={tag}>{tag}</span>)}</div><div className="why-strip"><Sparkles size={14}/><span><b>Why it surfaced:</b> {harnessWhy(tool, answers)}</span></div><div className="setup-strip"><div><span>Get started</span><a href={tool.officialHomepage} target="_blank" rel="noreferrer">Homepage <ExternalLink size={11}/></a></div><div><span>Install</span><b>{tool.installMethod}</b></div><div><span>Docs</span><a href={tool.docsUrl} target="_blank" rel="noreferrer">Setup guide <ExternalLink size={11}/></a></div><div><span>Verified</span><b>{tool.verifiedOnByField.docsUrl}</b></div></div><div className="quickstart-strip"><span>Official quickstart</span><code>{quickstartText(tool)}</code></div><button className="model-finder-button" onClick={onFindModel}><Sparkles size={14}/> Find your model <ArrowRight size={14}/></button><button className="details-toggle" onClick={() => setOpen(!open)}>{open ? "Hide details" : "Compare details"}<ChevronDown size={16} className={open ? "rotate" : ""}/></button>{open && <div className="tool-details"><div><span>Strengths</span><b>{tool.strengths}</b></div><div><span>Tradeoff</span><b>{tool.tradeoff}</b></div><div><span>Privacy</span><b>{tool.privacyControl}</b></div><div><span>Censorship</span><b>{tool.censorshipPosture}</b></div><div><span>Setup</span><b>{tool.setupDifficulty}</b></div><div><span>Cost</span><b>{tool.cost}</b></div></div>}<a className="tool-cta" href={tool.sourceUrl} target="_blank" rel="noreferrer">Explore {tool.name} <ExternalLink size={14}/></a></article>; }

function ModelFinder({ tool, harnessAnswers, initialAnswers, onBack, onHome, onSaveAnswers, onComplete }: { tool: CatalogOption; harnessAnswers: AnswerMap; initialAnswers: AnswerMap; onBack: () => void; onHome: () => void; onSaveAnswers: (answers: AnswerMap) => void; onComplete: (answers: AnswerMap) => void }) {
  const [answers, setAnswers] = useState<AnswerMap>(initialAnswers); const [step, setStep] = useState(Object.keys(initialAnswers).length === modelQuestions.length ? modelQuestions.length - 1 : 0); const [done, setDone] = useState(Object.keys(initialAnswers).length === modelQuestions.length); const q = modelQuestions[step];
  useEffect(() => { document.querySelector<HTMLHeadingElement>(".question-panel h1")?.focus(); }, [step]); const choose = (value: string) => { const next = { ...answers, [q.id]: value }; setAnswers(next); onSaveAnswers(next); window.setTimeout(() => { if (step === modelQuestions.length - 1) { setDone(true); onComplete(next); } else setStep(step + 1); }, 180); };
  const ranked = useMemo(() => { const sorted = [...modelCatalog.options].sort((a, b) => scoreModel(b, answers) - scoreModel(a, answers) || a.name.localeCompare(b.name)); if (answers.censorship === "unrestricted") { const alternative = sorted.findIndex(model => model.isLessMainstream); if (alternative > 2) { const [pick] = sorted.splice(alternative, 1); sorted.splice(2, 0, pick); } } return sorted.slice(0, 3); }, [answers]);
  if (done) { const shareUrl = buildShareUrl("model", harnessAnswers, answers, tool); return <main className="results-shell model-results"><header className="topbar container"><Brand/><div className="result-actions"><ThemeControl/><button className="text-button" onClick={onBack}><ArrowLeft size={15}/> Back to harnesses</button><button className="icon-button" onClick={onHome} title="Restart"><RotateCcw size={17}/></button></div></header><section className="results-hero container"><div className="eyebrow"><span className="eyebrow-dot"/> Round two / model field note</div><h1>A model route for <em>{tool.name}.</em></h1><p>The harness is the environment. These are a few model paths that could inhabit it — with the practical tradeoffs left visible.</p><div className="result-stats"><div><b>{modelCatalog.options.length}</b><span>model options</span></div><div><b>{Object.keys(answers).length}</b><span>signals considered</span></div><div><b>{modelCatalog.lastUpdatedLabel}</b><span>model data updated</span></div></div><ShareControls url={shareUrl} feedback={feedbackUrl(ranked[0], ranked, answers)}/></section><section className="recommendations container"><div className="recommendation-intro"><div><span className="section-index">04</span><h2>Model picks</h2></div><p>Two or three useful starting points, including a less-mainstream path when your answers support it.</p></div><div className="recommendation-grid">{ranked.map((model, index) => <ModelCard key={model.id} model={model} index={index} topScore={scoreModel(ranked[0], answers)} answers={answers}/>)}</div></section><footer className="site-footer container"><Brand/><span>Models are routes, not verdicts.</span><VersionLine/><button className="text-button" onClick={onBack}>Back to harnesses <ArrowRight size={14}/></button></footer></main>; }
  return <main className="quiz-shell"><header className="quiz-top"><button className="back-link" onClick={step === 0 ? onBack : () => setStep(step - 1)}><ArrowLeft size={16}/> {step === 0 ? "Back to harnesses" : "Previous"}</button><Brand/><ThemeControl/><span className="quiz-count">{String(step + 1).padStart(2, "0")} / {String(modelQuestions.length).padStart(2, "0")}</span></header><div className="progress-track"><div style={{ width: `${Math.max(8, Math.round((step / modelQuestions.length) * 100))}%` }}/></div><div className="quiz-layout container"><aside className="quiz-aside"><div className="eyebrow">Model route</div><p className="finder-harness">Inside <strong>{tool.name}</strong></p><div className="route-stack">{modelQuestions.map((item, i) => <div key={item.id} className={`route-step ${i === step ? "active" : i < step ? "done" : ""}`}><span>{i < step ? <Check size={12}/> : String(i + 1).padStart(2, "0")}</span><label>{item.kicker.split(" / ")[1]}</label></div>)}</div></aside><section className="question-panel" aria-live="polite"><div className="question-kicker">{q.kicker}</div><h1 tabIndex={-1}>{q.title}</h1><p className="question-subtitle">{q.subtitle}</p><div className="options-list">{q.options.map((option, i) => <button key={`${q.id}-${option.value}-${i}`} className={`option-row ${answers[q.id] === option.value ? "selected" : ""}`} onClick={() => choose(option.value)}><span className="option-number">{String.fromCharCode(65 + i)}</span><span className="option-copy"><strong>{option.label}</strong>{option.note && <small>{option.note}</small>}</span><ArrowRight size={17}/></button>)}</div><div className="question-foot"><span><LockKeyhole size={13}/> Your answers stay in this browser</span><span>{Object.keys(answers).length} answered</span></div></section></div></main>;
}

function ModelCard({ model, index, topScore, answers }: { model: ModelOption; index: number; topScore: number; answers: AnswerMap }) { return <article className={`tool-card model-card ${index === 0 ? "featured" : "plum"}`}><div className="tool-top"><div><span className="match-label">{index === 0 ? "Best model starting point" : model.isLessMainstream ? "Less-mainstream route" : "Useful alternative"}</span><h3>{model.name}</h3><span className="tool-type">{model.type}</span></div><span className="fit-score">{relativeFit(scoreModel(model, answers), topScore)}% <small>relative fit</small></span></div><p className="tool-desc">{model.description}</p><div className="tag-row">{model.tags.map(tag => <span key={tag}>{tag}</span>)}</div><div className="why-strip"><Sparkles size={14}/><span><b>Why it surfaced:</b> {modelWhy(model, answers)}</span></div><div className="tool-details model-details"><div><span>Hardware</span><b>{model.hardwareRequirement.vramTier}</b></div><div><span>Where</span><b>{model.localCloud}</b></div><div><span>Posture</span><b>{model.censorshipPosture}</b></div><div><span>License</span><b>{model.license}</b></div><div><span>Cost</span><b>{model.cost}</b></div><div><span>Verified</span><b>{model.verifiedOn}</b></div></div><a className="tool-cta" href={model.sourceUrl} target="_blank" rel="noreferrer">Read the model source <ExternalLink size={14}/></a></article>; }
function CompareView({ onBack }: { onBack: () => void }) {
  const [kind, setKind] = useState<"harness" | "model">("harness"); const [pattern, setPattern] = useState("all"); const [posture, setPosture] = useState("all"); const [where, setWhere] = useState("all"); const [cost, setCost] = useState("all"); const [sort, setSort] = useState<"asc" | "desc">("asc");
  const harnessRows = useMemo(() => catalog.options.filter((item) => (pattern === "all" || item.pattern === pattern) && (posture === "all" || item.censorshipPosture.toLowerCase().includes(posture)) && (where === "all" || item.localCloud.toLowerCase().includes(where)) && (cost === "all" || item.cost.toLowerCase().includes(cost))).sort((a, b) => { const rank = (value: string) => value.toLowerCase().startsWith("easy") ? 1 : value.toLowerCase().startsWith("low") ? 1 : value.toLowerCase().startsWith("medium") ? 2 : 3; return (rank(a.setupDifficulty) - rank(b.setupDifficulty)) * (sort === "asc" ? 1 : -1) || a.name.localeCompare(b.name); }), [pattern, posture, where, cost, sort]);
  const modelSetupRank = (item: ModelOption) => item.localCloud.toLowerCase().includes("cloud") || item.hardwareRequirement.vramTier.toLowerCase().includes("no gpu") || item.hardwareRequirement.vramTier.toLowerCase().includes("cpu") ? 1 : item.hardwareRequirement.vramTier.includes("8") || item.hardwareRequirement.vramTier.includes("12") ? 2 : 3;
  const modelSetupLabel = (item: ModelOption) => modelSetupRank(item) === 1 ? "Easy" : modelSetupRank(item) === 2 ? "Moderate" : "Deep";
  const modelRows = useMemo(() => modelCatalog.options.filter((item) => (posture === "all" || item.censorshipPosture.toLowerCase().includes(posture)) && (where === "all" || item.localCloud.toLowerCase().includes(where)) && (cost === "all" || item.cost.toLowerCase().includes(cost))).sort((a, b) => (modelSetupRank(a) - modelSetupRank(b)) * (sort === "asc" ? 1 : -1) || a.name.localeCompare(b.name)), [posture, where, cost, sort]);
  return <main className="compare-shell"><header className="topbar container"><button className="back-link" onClick={onBack}><ArrowLeft size={16}/> Back to atlas</button><Brand/><ThemeControl/><span className="compare-count">{kind === "harness" ? `${harnessRows.length} of ${catalog.options.length}` : `${modelRows.length} of ${modelCatalog.options.length}`}</span></header><section className="compare-page container"><div className="eyebrow"><span className="eyebrow-dot"/> Utility view / the whole table</div><h1>See the <em>full field.</em></h1><p className="compare-lede">The map gives you shape. This table gives you handles for comparing every catalog route without turning the options into a verdict.</p><div className="compare-tabs"><button className={kind === "harness" ? "active" : ""} onClick={() => setKind("harness")}>{catalog.options.length} harness options</button><button className={kind === "model" ? "active" : ""} onClick={() => setKind("model")}>{modelCatalog.options.length} model options</button></div><div className="compare-filters"><label><span>Pattern</span><select value={pattern} onChange={(e) => setPattern(e.target.value)} disabled={kind === "model"}><option value="all">All patterns</option>{catalog.patterns.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label><span>Censorship</span><select value={posture} onChange={(e) => setPosture(e.target.value)}><option value="all">All postures</option><option value="filtered">Filtered</option><option value="provider">Provider</option><option value="less filtered">Less filtered</option><option value="model-dependent">Model-dependent</option></select></label><label><span>Where</span><select value={where} onChange={(e) => setWhere(e.target.value)}><option value="all">Local + cloud</option><option value="local">Local</option><option value="cloud">Cloud</option><option value="hybrid">Hybrid</option></select></label><label><span>Cost</span><select value={cost} onChange={(e) => setCost(e.target.value)}><option value="all">All costs</option><option value="free">Free</option><option value="paid">Paid</option><option value="open source">Open source</option></select></label><button className="secondary-button compact" onClick={() => setSort(sort === "asc" ? "desc" : "asc")}><ArrowUpDown size={14}/> Setup {sort === "asc" ? "easy → deep" : "deep → easy"}</button></div>{kind === "harness" ? <div className="table-wrap"><table><caption className="sr-only">All Agent Atlas harness options</caption><thead><tr><th>Name</th><th>Pattern</th><th>Where</th><th>Censorship</th><th>Setup</th><th>Cost</th></tr></thead><tbody>{harnessRows.map((item) => <tr key={item.id}><th scope="row"><a href={item.sourceUrl} target="_blank" rel="noreferrer">{item.name}</a><small>{item.type}</small></th><td>{item.pattern}</td><td>{item.localCloud}</td><td>{item.censorshipPosture}</td><td>{item.setupDifficulty}</td><td>{item.cost}</td></tr>)}</tbody></table></div> : <div className="table-wrap"><table><caption className="sr-only">All Agent Atlas model options</caption><thead><tr><th>Name</th><th>Type</th><th>Hardware</th><th>Where</th><th>Setup</th><th>Posture</th><th>Cost</th></tr></thead><tbody>{modelRows.map((item) => <tr key={item.id}><th scope="row"><a href={item.sourceUrl} target="_blank" rel="noreferrer">{item.name}</a><small>{item.license}</small></th><td>{item.type}</td><td>{item.hardwareRequirement.vramTier}</td><td>{item.localCloud}</td><td>{modelSetupLabel(item)}</td><td>{item.censorshipPosture}</td><td>{item.cost}</td></tr>)}</tbody></table></div>}<footer className="site-footer"><Brand/><VersionLine/></footer></section></main>;
}
export default function Home() { const shared = useMemo(() => readShareState(), []); const [mode, setMode] = useState<Mode>(shared.mode); const [answers, setAnswers] = useState<AnswerMap>(shared.answers); const [modelAnswers, setModelAnswers] = useState<AnswerMap>(shared.modelAnswers); const [selectedTool, setSelectedTool] = useState<CatalogOption | null>(shared.selectedTool); if (mode === "quiz") return <Quiz onFinish={(a) => { setAnswers(a); setModelAnswers({}); persistShareUrl("results", a); setMode("results"); }} onBack={() => setMode("landing")} />; if (mode === "results") return <Results answers={answers} modelAnswers={modelAnswers} onRestart={() => { setAnswers({}); setModelAnswers({}); setSelectedTool(null); setMode("landing"); }} onBackToQuiz={() => setMode("quiz")} onCompare={() => setMode("compare")} onFindModel={(tool) => { setSelectedTool(tool); setModelAnswers({}); setMode("modelFinder"); }} />; if (mode === "modelFinder" && selectedTool) return <ModelFinder tool={selectedTool} harnessAnswers={answers} initialAnswers={modelAnswers} onSaveAnswers={setModelAnswers} onComplete={(a) => { setModelAnswers(a); persistShareUrl("model", answers, a, selectedTool); }} onBack={() => setMode("results")} onHome={() => { setSelectedTool(null); setAnswers({}); setModelAnswers({}); setMode("landing"); }} />; if (mode === "map") return <MapView onBack={() => setMode("landing")} onStart={() => setMode("quiz")} onCompare={() => setMode("compare")} />; if (mode === "compare") return <CompareView onBack={() => setMode("landing")} />; return <Landing onStart={() => setMode("quiz")} onMap={() => setMode("map")} onCompare={() => setMode("compare")} />; }

function MapView({ onBack, onStart, onCompare }: { onBack: () => void; onStart: () => void; onCompare: () => void }) { return <main className="map-shell"><header className="topbar container"><button className="back-link" onClick={onBack}><ArrowLeft size={16}/> Back to atlas</button><Brand/><ThemeControl/><button className="text-button" onClick={onCompare}><Table2 size={15}/> See the full table</button><button className="primary-button compact" onClick={onStart}>Find my route <ArrowRight size={15}/></button></header><section className="map-page container"><div className="eyebrow"><span className="eyebrow-dot"/> A tiny orientation tour</div><h1>Four ways an agent<br/><em>can show up.</em></h1><p className="map-lede">Think of these as shapes, not product categories. Most tools blend two or three — the point is to notice what kind of relationship you’re actually looking for.</p><div className="big-map"><div className="big-map-line l1"/><div className="big-map-line l2"/><div className="big-map-line l3"/><div className="big-map-center"><Compass size={36}/><span>your<br/>use case</span></div><div className="big-map-node n1"><span>01</span><b>Home base</b><small>{catalog.options.filter(item => item.pattern === "home-base").length} paths</small></div><div className="big-map-node n2"><span>02</span><b>Workbench</b><small>{catalog.options.filter(item => item.pattern === "workbench").length} paths</small></div><div className="big-map-node n3"><span>03</span><b>Specialist crew</b><small>{catalog.options.filter(item => item.pattern === "specialist-crew").length} paths</small></div><div className="big-map-node n4"><span>04</span><b>Local layer</b><small>{catalog.options.filter(item => item.pattern === "local-layer").length} paths</small></div></div><div className="map-notes"><div><span>FIELD NOTE 01</span><p>Start with the environment where the work already lives.</p></div><div><span>FIELD NOTE 02</span><p>Autonomy is a dial, not a binary. You can add guardrails.</p></div><div><span>FIELD NOTE 03</span><p>Last updated {catalog.lastUpdatedLabel}; every source link lives in the catalog JSON.</p></div></div><footer className="site-footer container"><Brand/><VersionLine/></footer></section></main>; }
