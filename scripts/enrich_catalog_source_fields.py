import json
from pathlib import Path

CATALOG = Path(__file__).parents[1] / "client/src/data/agent-catalog.json"
DATE = "2026-12-20"

# Official homepages, install paths, quickstarts, and docs verified in the
# source-research pass. The existing catalog fields are intentionally preserved.
rows = [
  ["chatgpt","https://chatgpt.com/","app",["macOS","Windows","iOS","Android","web browser"],None,None,"https://chatgpt.com/download/","Official download page provides desktop and mobile links; no shell command is exposed."],
  ["claude-projects","https://claude.ai/","none",["web browser"],None,None,"https://support.anthropic.com/en/articles/9517075-what-are-projects","Hosted workspace feature; no separate install."],
  ["lm-studio","https://lmstudio.ai/","download",["macOS","Windows","Linux"],None,None,"https://lmstudio.ai/docs","Official docs direct users to OS installers; no shell command is exposed."],
  ["jan","https://jan.ai/","download",["macOS","Windows","Linux"],None,None,"https://jan.ai/docs","Official desktop downloads and quickstart docs; no shell command is asserted."],
  ["anythingllm","https://anythingllm.com/","app",["macOS","Windows","Linux"],None,None,"https://docs.anythingllm.com/installation-desktop/overview","Official desktop installation is documented for Mac, Windows, and Linux."],
  ["open-webui","https://openwebui.com/","docker",["macOS","Linux","Windows","Docker","Kubernetes"],"docker run -d -p 3000:8080 --add-host=host.docker.internal:host-gateway -v open-webui:/app/backend/data -e WEBUI_SECRET_KEY=your-secret-key --name open-webui --restart always ghcr.io/open-webui/open-webui:main","https://docs.openwebui.com/getting-started/quick-start/","https://docs.openwebui.com/getting-started/quick-start/","Official Docker quickstart; replace the placeholder secret as instructed."],
  ["sillytavern","https://sillytavern.app/","npm",["Windows","Linux","macOS","Android (Termux)","Docker","Node.js"],"npx sillytavern@latest","https://docs.sillytavern.app/installation/","https://docs.sillytavern.app/installation/","Official docs cover desktop, Termux, Docker, and the npm package."],
  ["openclaw","https://openclaw.ai/","npm",["macOS","Linux","Windows","WSL2","Node.js","Docker"],"npm install -g openclaw@latest --allow-scripts=openclaw","https://docs.openclaw.ai/install","https://docs.openclaw.ai/install","Official npm install path; OS installers and containers are also documented."],
  ["hermes-agent","https://hermesagent.com/","app",["macOS","Windows","Linux","WSL2","Android","iOS"],"curl -fsSL https://hermesagent.com/install.sh | bash","https://github.com/NousResearch/hermes-agent","https://hermesagent.com/docs/getting-started/installation","Official desktop/mobile apps plus an official CLI installer for Linux/macOS/WSL2."],
  ["ollama","https://ollama.com/","download",["macOS","Linux","Windows"],"curl -fsSL https://ollama.com/install.sh | sh","https://ollama.com/download","https://docs.ollama.com/quickstart.md","Official macOS/Linux shell installer; Windows PowerShell and DMG paths are also documented."],
  ["llama-cpp","https://github.com/ggml-org/llama.cpp","download",["macOS","Linux","Windows","Docker","Android","CMake/C++"],"curl -LsSf https://llama.app/install.sh | sh","https://github.com/ggml-org/llama.cpp","https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md","Official repository provides installer scripts, releases, Docker, and source builds."],
  ["koboldcpp","https://github.com/LostRuins/koboldcpp","download",["Windows","Linux","macOS","NVIDIA CUDA","CPU"],None,None,"https://github.com/LostRuins/koboldcpp","Official repository provides platform releases and source/build instructions; no single canonical shell quickstart was asserted."],
  ["textgen","https://github.com/oobabooga/text-generation-webui","download",["Windows","Linux","macOS","NVIDIA CUDA","AMD ROCm","CPU"],None,None,"https://github.com/oobabooga/text-generation-webui","Official repository provides one-click installers and platform-specific setup scripts; no single command was asserted."],
  ["openhands","https://openhands.dev/","npm",["Windows","macOS","Linux"],"npm install -g @openhands/agent-canvas","https://docs.openhands.dev/openhands/usage/agent-canvas/setup","https://docs.openhands.dev/","Official docs provide npm, npx, Docker, and desktop paths."],
  ["agent-zero","https://www.agent-zero.ai/","download",["Windows","macOS","Linux"],"curl -fsSL https://bash.agent-zero.ai | bash -s -- --quick-start --name agent-zero --port 5080","https://github.com/agent0ai/agent-zero/blob/main/docs/setup/installation.md","https://github.com/agent0ai/agent-zero/tree/main/docs","Official installation docs cover Launcher downloads, A0 Install, and Docker."],
  ["cline","https://cline.bot/","npm",["Windows","macOS","Linux"],"npm i -g cline","https://github.com/cline/cline","https://docs.cline.bot/","Official repository documents the npm CLI plus desktop and editor integrations."],
  ["roo-code","https://roocode.com","app",["Windows","macOS","Linux"],None,None,"https://docs.roocode.com/getting-started/installing","Official docs describe VS Code Marketplace, Open VSX, and VSIX installation; catalog status remains discontinued."],
  ["aider","https://aider.chat","pip",["Windows","macOS","Linux"],"python -m pip install aider-install","https://aider.chat/docs/install.html","https://aider.chat/docs/","Official installation guide provides pip and OS installer paths."],
  ["opencode","https://opencode.ai","npm",["Windows","macOS","Linux"],"npm install -g @opencode/cli","https://opencode.ai/docs","https://opencode.ai/docs","Official docs list npm and native binary paths."],
  ["zed-acp","https://agentclientprotocol.com/","none",[],None,None,"https://agentclientprotocol.com/get-started/introduction","ACP is a protocol rather than an end-user package; no install command."],
  ["n8n","https://n8n.io/","npm",["Linux","macOS","Windows"],"npx n8n","https://docs.n8n.io/hosting/installation/npm/","https://docs.n8n.io/try-it-out/","Official npm docs provide npx n8n and specify supported Node versions."],
  ["flowise","https://flowiseai.com/","npm",["Linux","macOS","Windows"],"npm install -g flowise","https://github.com/FlowiseAI/Flowise#quick-start","https://github.com/FlowiseAI/Flowise","Official repository Quick Start requires Node.js >=20 and provides the npm command."],
  ["dify","https://dify.ai/","docker",["macOS","Linux","Windows with WSL 2"],"docker compose up -d","https://docs.dify.ai/en/self-host/deploy/quick-start/docker-compose","https://docs.dify.ai/en/quick-start","Official Docker Compose path; cloud use requires no local install."],
  ["litellm","https://litellm.ai/","docker",["Linux","macOS","Windows"],"curl -fsSL https://raw.githubusercontent.com/BerriAI/litellm/main/litellm/scripts/quickstart.sh | sh","https://docs.litellm.ai/docs/proxy/docker_quick_start","https://docs.litellm.ai/docs/","Official gateway quickstart provides the cited script and Docker Compose paths."],
  ["crewai","https://crewai.com/","pip",["Linux","macOS","Windows"],"uv tool install crewai","https://docs.crewai.com/en/installation","https://docs.crewai.com/en/quickstart","Official docs provide uv installation; catalog method remains pip-compatible package install."],
  ["ag2","https://www.ag2.ai/","pip",[],"pip install ag2","https://www.ag2.ai/","https://docs.ag2.ai/","Official homepage visibly provides pip install ag2; no OS list was stated."],
  ["microsoft-autogen","https://github.com/microsoft/autogen","none",[],None,None,"https://microsoft.github.io/autogen/","Official repository is archived and directs new users to Microsoft Agent Framework."],
  ["langgraph","https://www.langchain.com/langgraph","pip",[],"pip install -U langgraph","https://docs.langchain.com/oss/python/langgraph/overview","https://docs.langchain.com/oss/python/langgraph/overview","Official LangChain docs provide the pip command; no OS list was stated."],
  ["huggingface-hub","https://huggingface.co","pip",["Python 3.10+","Linux","macOS","Windows"],"pip install --upgrade huggingface_hub","https://huggingface.co/docs/huggingface_hub/installation","https://huggingface.co/docs/huggingface_hub/installation","Official docs support pip on Python 3.10+ and document standalone CLI installers too."],
  ["unsloth","https://unsloth.ai","pip",["Linux","macOS","Windows","WSL2","Docker","Python"],"pip install unsloth","https://unsloth.ai/docs/get-started/fine-tuning-llms-guide","https://unsloth.ai/docs/get-started/install","Official docs cover Desktop, Studio, Docker, and Core Python package paths."],
  ["comfyui","https://www.comfy.org","pip",["Windows","macOS","Linux","Python/Conda","NVIDIA CUDA","AMD ROCm","Apple Silicon","Intel XPU"],"python main.py","https://docs.comfy.org/installation/manual_install","https://docs.comfy.org/installation/manual_install","Official manual install requires repository setup and pip dependencies before the start command."],
  ["stable-diffusion-webui-forge","https://github.com/lllyasviel/stable-diffusion-webui-forge","download",["Windows","NVIDIA CUDA 12.1","NVIDIA CUDA 12.4","Python bundled in one-click package","Git bundled in one-click package"],"run.bat","https://github.com/lllyasviel/stable-diffusion-webui-forge","https://github.com/lllyasviel/stable-diffusion-webui-forge","Official repository recommends unpacking the Windows one-click archive, then update.bat and run.bat."],
  ["wan21","https://wan.video","download",["Linux","Python","PyTorch 2.4+","NVIDIA GPU/CUDA","Consumer GPU for T2V-1.3B"],"pip install -r requirements.txt","https://github.com/Wan-Video/Wan2.1","https://github.com/Wan-Video/Wan2.1","Official repository documents pip dependencies and Hugging Face/ModelScope checkpoint downloads."],
  ["wan22","https://wan.video","download",["Linux","Python","PyTorch 2.4+","NVIDIA GPU/CUDA","Consumer NVIDIA GPU for TI2V-5B"],"pip install -r requirements.txt","https://github.com/Wan-Video/Wan2.2","https://github.com/Wan-Video/Wan2.2","Official repository documents pip dependencies and Hugging Face/ModelScope checkpoint downloads."],
  ["openfilm","https://openfilm.dev","npm",["Node.js 22.2+","macOS","Windows","Linux with Node.js and ffmpeg","Coding-agent runtimes"],"npx skills add openfilm/openfilm","https://github.com/openfilm/openfilm","https://github.com/openfilm/openfilm","Official repository provides desktop downloads and the npx agent-skill quickstart."],
  ["open-sora","https://github.com/hpcaitech/Open-Sora","pip",["Linux","Python 3.10","Conda","PyTorch 2.4+","CUDA 12.1 example","Multi-GPU torchrun"],"pip install -v .","https://github.com/hpcaitech/Open-Sora","https://github.com/hpcaitech/Open-Sora","Official repository quickstart uses a Python 3.10 Conda environment and pip install."],
  ["hunyuan-video","https://aivideo.hunyuan.tencent.com","pip",["Linux","Python/Conda","NVIDIA GPU/CUDA 11.8 or 12.6","PyTorch"],"pip install -r requirements.txt","https://github.com/Tencent-Hunyuan/HunyuanVideo","https://github.com/Tencent-Hunyuan/HunyuanVideo","Official Tencent repository documents Linux/CUDA installation and weights."],
  ["abliteration","https://docs.abliteration.ai/what-is-abliteration","none",["OpenAI-compatible HTTP API","Anthropic-compatible HTTP API"],None,None,"https://docs.abliteration.ai/what-is-abliteration","A behavior-editing technique and hosted model/API documentation, not a standalone package."],
  ["heretic","https://github.com/p-e-w/heretic","none",["Python 3.10+","PyTorch 2.6+"],"pip install -U heretic\nheretic Qwen/Qwen3-4B-Instruct-2507","https://github.com/p-e-w/heretic/blob/master/README.md","https://github.com/p-e-w/heretic/blob/master/README.md","Official README provides the commands, but the repository is archived; install method remains none for new users."],
  ["abliteration-ai","https://abliteration.ai/","app",["Web browser","OpenAI-compatible HTTP API","Anthropic-compatible HTTP API"],"from openai import OpenAI\n\nclient = OpenAI(\n    base_url=\"https://api.abliteration.ai/v1\",\n    api_key=os.environ[\"ABLIT_KEY\"],\n)","https://docs.abliteration.ai/api/openai-compatibility","https://docs.abliteration.ai/api/openai-compatibility","Official hosted web/API service; the documented Python client requires an API key."],
  ["awesome-refusal-suppression","https://github.com/ant-research/Awesome-Refusal-Suppression","none",[],None,None,"https://github.com/ant-research/Awesome-Refusal-Suppression","A curated research index, not an installable app or package."],
]

catalog = json.loads(CATALOG.read_text())
by_id = {row[0]: row for row in rows}
missing = [option["id"] for option in catalog["options"] if option["id"] not in by_id]
extra = [row[0] for row in rows if row[0] not in {option["id"] for option in catalog["options"]}]
if missing or extra or len(rows) != len(catalog["options"]):
    raise SystemExit(f"mapping mismatch: missing={missing}, extra={extra}, rows={len(rows)}, options={len(catalog['options'])}")

for option in catalog["options"]:
    _id, homepage, method, platforms, command, command_source, docs, note = by_id[option["id"]]
    option.update({
        "officialHomepage": homepage,
        "installMethod": method,
        "installPlatforms": platforms,
        "quickstartCommand": command,
        "quickstartSourceUrl": command_source,
        "docsUrl": docs,
        "verifiedOnByField": {"officialHomepage": DATE, "installMethod": DATE, "installPlatforms": DATE, "quickstartCommand": DATE, "docsUrl": DATE},
        "setupSourceNote": note,
    })

CATALOG.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n")
print(f"enriched {len(catalog['options'])} options; catalog version remains {catalog['version']}")
