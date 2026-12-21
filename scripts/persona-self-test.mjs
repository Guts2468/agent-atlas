import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const catalogPath = resolve(process.cwd(), "client/src/data/agent-catalog.json");
const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
const modelCatalogPath = resolve(process.cwd(), "client/src/data/model-catalog.json");
const modelCatalog = JSON.parse(await readFile(modelCatalogPath, "utf8"));

// Keep this formula aligned with scoreTool in client/src/pages/Home.tsx.
function scoreTool(tool, answers) {
  const matched = Object.values(answers).reduce(
    (score, answer) => score + (tool.fitSignals.includes(answer) ? 2 : 0),
    0,
  );
  const statusPenalty = tool.status === "active" || tool.status === "active-technique" ? 0 : -12;
  const curiosityBonus =
    answers.experiment === "unusual" || answers.experiment === "surprise"
      ? tool.fitSignals.includes("model-rabbit-hole") || tool.fitSignals.includes("edge-open-models")
        ? 3
        : 0
      : 0;
  return matched + curiosityBonus + statusPenalty;
}

function scoreModel(model, answers) {
  let score = 0;
  const signals = model.fitSignals;
  if (signals.includes(answers.hardware)) score += 5;
  if (answers.hardware === "no-gpu" && model.localCloud === "Cloud") score += 5;
  if (answers.hardware === "ram-only" && signals.includes("ram-only")) score += 5;
  if (answers.privacy === "local-first" && model.localCloud.includes("Local")) score += 5;
  if (answers.privacy === "cloud-fine" && model.localCloud.includes("Cloud")) score += 4;
  if (answers.privacy === "hybrid") score += 2;
  if (signals.includes(answers.task)) score += 5;
  if (answers.censorship === "unrestricted" && (signals.includes("unrestricted") || signals.includes("edge-open-models"))) score += 7;
  if (answers.censorship === "provider-policy" && signals.includes("provider-policy")) score += 5;
  if (answers.censorship === "balanced" && !signals.includes("unrestricted")) score += 2;
  if (signals.includes(answers.budget)) score += 3;
  if (answers.setup === "deep" && (signals.includes("model-rabbit-hole") || model.isLessMainstream)) score += 4;
  if (answers.setup === "easy" && (signals.includes("proven") || model.localCloud === "Cloud")) score += 3;
  return score;
}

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
      score: scoreTool(tool, persona.answers),
    }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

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
    score: scoreModel(model, round2Persona.answers),
  }))
  .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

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
