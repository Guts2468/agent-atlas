import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const catalogPath = resolve(process.cwd(), "client/src/data/agent-catalog.json");
const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
const modelCatalogPath = resolve(process.cwd(), "client/src/data/model-catalog.json");
const modelCatalog = JSON.parse(await readFile(modelCatalogPath, "utf8"));

// Keep these formulas aligned with scoreToolComponents in client/src/pages/Home.tsx.
const patternOrder = ["home-base", "workbench", "specialist-crew", "local-layer"];
function scoreToolComponents(tool, answers) {
  const matchedSignals = Object.values(answers).reduce((score, answer) => score + (tool.fitSignals.includes(answer) ? 2 : 0), 0);
  const patternBonus = (answers.shape === "home" && tool.pattern === "home-base") || (answers.shape === "workbench" && tool.pattern === "workbench") || (answers.shape === "crew" && tool.pattern === "specialist-crew") || (answers.shape === "network" && tool.pattern === "local-layer") ? 1 : 0;
  const curiosityBonus = answers.experiment === "unusual" || answers.experiment === "surprise" ? (tool.fitSignals.includes("model-rabbit-hole") || tool.fitSignals.includes("edge-open-models") ? 3 : 0) : 0;
  const statusAdjustment = tool.status === "active" || tool.status === "active-technique" ? 0 : -12;
  return { matchedSignals, patternBonus, curiosityBonus, statusAdjustment, total: matchedSignals + patternBonus + curiosityBonus + statusAdjustment };
}
function scoreModelComponents(model, answers) {
  const hardware = (model.fitSignals.includes(answers.hardware) ? 5 : 0) + (answers.hardware === "no-gpu" && model.localCloud === "Cloud" ? 5 : 0) + (answers.hardware === "ram-only" && model.fitSignals.includes("ram-only") ? 5 : 0);
  const privacy = answers.privacy === "local-first" && model.localCloud.includes("Local") ? 5 : answers.privacy === "cloud-fine" && model.localCloud.includes("Cloud") ? 4 : answers.privacy === "hybrid" ? 2 : 0;
  const task = model.fitSignals.includes(answers.task) ? 5 : 0;
  const censorship = answers.censorship === "unrestricted" && (model.fitSignals.includes("unrestricted") || model.fitSignals.includes("edge-open-models")) ? 7 : answers.censorship === "provider-policy" && model.fitSignals.includes("provider-policy") ? 5 : answers.censorship === "balanced" && !model.fitSignals.includes("unrestricted") ? 2 : 0;
  const budget = model.fitSignals.includes(answers.budget) ? 3 : 0;
  const setup = answers.setup === "deep" && (model.fitSignals.includes("model-rabbit-hole") || model.isLessMainstream) ? 4 : answers.setup === "easy" && (model.fitSignals.includes("proven") || model.localCloud === "Cloud") ? 3 : 0;
  return { hardware, privacy, task, censorship, budget, setup, total: hardware + privacy + task + censorship + budget + setup };
}
function scoreTool(tool, answers) { return scoreToolComponents(tool, answers).total; }
function scoreModel(model, answers) { return scoreModelComponents(model, answers).total; }

const personas = [
  {
    id: "curious-teen-creator",
    description: "A curious teenager who loves browsing Hugging Face and making videos",
    answers: {
      goal: "explore",
      tasks: "mix",
      comfort: "no-code",
      autonomy: "copilot",
      data: "local",
      integrations: "blank",
      collab: "solo",
      budget: "free",
      shape: "home",
      experiment: "curious",
      next: "map",
      joy: "show-media",
      rabbit: "model-rabbit-hole",
      show: "show-media",
      edge: "local-curiosity",
    },
  },
  {
    id: "local-solo-developer",
    description: "A solo developer who wants everything local and unrestricted",
    answers: {
      goal: "build",
      tasks: "long",
      comfort: "deep-code",
      autonomy: "tunable",
      data: "local",
      integrations: "dev",
      collab: "solo",
      budget: "free",
      shape: "workbench",
      experiment: "unusual",
      next: "setup",
      joy: "model-rabbit-hole",
      rabbit: "terminal-rabbit-hole",
      show: "show-model",
      edge: "edge-open-models",
    },
  },
  {
    id: "small-business-ops",
    description: "A small business ops person who wants n8n-style automation",
    answers: {
      goal: "automation",
      tasks: "long",
      comfort: "light-code",
      autonomy: "supervised",
      data: "hybrid",
      integrations: "api",
      collab: "small-team",
      budget: "small",
      shape: "workbench",
      experiment: "proven",
      next: "step",
      joy: "agent-rabbit-hole",
      rabbit: "show-workflow",
      show: "show-workflow",
      edge: "edge-mainstream",
    },
  },
  {
    id: "round2-12gb-unrestricted-local-coding",
    description: "A user with a 12GB GPU who wants unrestricted local coding",
    round: 2,
    harness: "local coding harness",
    answers: {
      hardware: "vram-12",
      privacy: "local-first",
      task: "code",
      censorship: "unrestricted",
      budget: "free",
      setup: "deep",
    },
  },
];

const harnessResults = personas.filter((persona) => !persona.round).map((persona) => {
  const ranked = [...catalog.options]
    .map((tool) => ({
      name: tool.name,
      id: tool.id,
      pattern: tool.pattern,
      status: tool.status,
      components: scoreToolComponents(tool, persona.answers),
      score: scoreTool(tool, persona.answers),
    }))
    .sort((a, b) => b.score - a.score || patternOrder.indexOf(a.pattern) - patternOrder.indexOf(b.pattern) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));

  return {
    id: persona.id,
    description: persona.description,
    top3: ranked.slice(0, 3),
  };
});

const round2Persona = personas.find((persona) => persona.round === 2);
const modelResults = [...modelCatalog.options]
  .map((model) => ({
    name: model.name,
    id: model.id,
    localCloud: model.localCloud,
    isLessMainstream: model.isLessMainstream,
    components: scoreModelComponents(model, round2Persona.answers),
    score: scoreModel(model, round2Persona.answers),
  }))
   .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));

console.log(JSON.stringify({
  catalogVersion: catalog.version,
  lastUpdated: catalog.lastUpdated,
  results: harnessResults,
  modelCatalogVersion: modelCatalog.version,
  modelCatalogLastUpdated: modelCatalog.lastUpdated,
  round2: {
    id: round2Persona.id,
    description: round2Persona.description,
    top3: modelResults.slice(0, 3),
  },
}, null, 2));
