import { readFile } from "node:fs/promises";

const harnessCatalog = JSON.parse(await readFile(new URL("../client/src/data/agent-catalog.json", import.meta.url), "utf8"));
const modelCatalog = JSON.parse(await readFile(new URL("../client/src/data/model-catalog.json", import.meta.url), "utf8"));
const failures = [];
const urls = new Map();

function addUrls(catalogName, option, fields) {
  for (const field of fields) {
    const value = option[field];
    if (typeof value === "string" && /^https?:\/\//i.test(value)) urls.set(value, `${catalogName}/${option.id}.${field}`);
  }
}

for (const option of harnessCatalog.options) addUrls("harness", option, ["officialHomepage", "docsUrl", "sourceUrl", "quickstartSourceUrl"]);
for (const option of modelCatalog.options) addUrls("model", option, ["sourceUrl"]);

const litellm = harnessCatalog.options.find(option => option.id === "litellm");
if (litellm?.quickstartCommand !== 'pip install "litellm[proxy]"') failures.push('LiteLLM quickstartCommand must remain exactly: pip install "litellm[proxy]"');
if (litellm?.quickstartSourceUrl !== "https://docs.litellm.ai/docs/") failures.push("LiteLLM quickstartSourceUrl changed from https://docs.litellm.ai/docs/");

async function checkUrl(url, owner) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, { method: "GET", redirect: "follow", signal: controller.signal, headers: { "user-agent": "agent-atlas-catalog-verifier/1.0" } });
    // A server-side 401/403/429 still proves that the URL resolves; treat it
    // as reachable while failing on missing pages and other broken responses.
    if (!response.ok && ![401, 403, 429].includes(response.status)) failures.push(`${owner}: ${url} returned HTTP ${response.status}`);
    else console.log(`OK ${response.status} ${owner} ${url}`);
  } catch (error) {
    failures.push(`${owner}: ${url} failed (${error instanceof Error ? error.message : String(error)})`);
  } finally {
    clearTimeout(timer);
  }
}

for (const [url, owner] of urls) await checkUrl(url, owner);
console.log(`Checked ${urls.size} unique catalog URLs.`);
if (failures.length) {
  console.error(`Catalog verification failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log("Catalog sources and LiteLLM quickstart verified.");
}
