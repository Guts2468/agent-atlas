# Agent Atlas: local-model stacks

**Access date for all sources:** 2026-12-19. Facts below are limited to the official pages and repositories cited in each entry. A tool's deployment posture is not a claim about the safety, refusal behavior, or censorship of any model or provider it can connect to.

## Compact catalog table

| Option | Official URL | Core purpose | Normal usage | Local/cloud posture | Privacy and control | Cost shape | Setup difficulty | Censorship posture / uncertainty |
|---|---|---|---|---|---|---|---|---|
| Ollama | [ollama.com](https://ollama.com) | Run and integrate open models with a local runtime/API; official site also offers cloud models | Hybrid; local is the zero-cost default, cloud is available | Local-first runtime with optional hosted cloud | Local runs are positioned as private and under the operator's control; cloud requests leave the device | Local use: $0, no subscription, no service fees on the listed individual plan; cloud is pay-per-token; paid Pro/Max subscriptions add credits and larger-model access | Low for local app/CLI; API/server integration is moderate | Model/provider dependent. Official site advertises models “that don’t refuse the work” in a security use case, but this is not a blanket claim about all Ollama models. |
| LM Studio | [lmstudio.ai](https://lmstudio.ai) | Desktop app/runtime for downloading and running open models, with agent and work features in the current Bionic product | Hybrid | Natively local model and voice processing, with optional frontier/cloud services | Official site says voice/audio is processed locally and says its cloud services have zero data retention; exact data paths depend on enabled cloud features | Current official homepage does not state a general license or complete price schedule; do not assume free/commercial terms from the page | Low-to-moderate desktop setup; hardware/model choice still matters | Model/provider dependent. No product-wide censorship claim verified. |
| llama.cpp | [GitHub repository](https://github.com/ggml-org/llama.cpp) | C/C++ inference library and tools for running LLM/MLLM models, including CLI and OpenAI-compatible server | Local, with cloud deployment possible | Designed for local and cloud execution; operator controls the host and model files | Self-hosted source/binaries and local server provide strong operational control; network exposure is operator-configured | MIT-licensed project; no hosted service price is part of the project itself; compute and model licenses are separate | Moderate-to-high for nontechnical users because builds, binaries, hardware backends, and model files are choices | Model-dependent. llama.cpp itself does not set a universal refusal/censorship policy. |
| KoboldCpp | [GitHub repository](https://github.com/LostRuins/koboldcpp) | Portable local GGUF runner with bundled KoboldAI web UI, APIs, and creative/roleplay features | Local by default; hybrid when external providers or cloud GPUs are selected | Single-file local executable; official README also documents external providers, Colab, RunPod, Docker, and a public demo | Local model/UI/API can stay on the user's machine; external-provider and public/cloud modes transfer prompts to those services | Free/open-source AGPL-3.0 software; external providers and rented/cloud GPU services may charge independently | Low for prebuilt binaries (“one file, zero install”); moderate for model/hardware tuning | Model/provider dependent. The UI exposes many backends/providers; no universal censorship policy is verified. |
| SillyTavern | [GitHub repository](https://github.com/SillyTavern/SillyTavern) | Locally installed power-user frontend for many LLM APIs, roleplay, prompt/lorebook, image, and TTS integrations | Hybrid in practice; local install, but backend may be local or hosted | Local UI with connectors for local backends and hosted APIs; project says it provides no online/hosted service | Project says it does not programmatically track user data and gives users prompt/backend control; privacy depends on the connected backend | Free and open source under AGPL-3.0; connected API providers may charge | Moderate: Node.js 20+ and backend/provider configuration; hardware requirements for local inference belong to the selected backend/model | Model/provider dependent. A frontend cannot establish the behavior of the selected model or API. |
| text-generation-webui / TextGen | [GitHub repository](https://github.com/oobabooga/text-generation-webui) | Desktop/web UI and API for local text/vision generation, multiple inference backends, tools, extensions, and LoRA training | Local | Official README describes a local desktop app, offline/private operation, and local OpenAI/Anthropic-compatible API; cloud/remote deployment is possible if the operator exposes it | README claims no telemetry, no external resources, and no remote update requests for the app's offline mode | AGPL-3.0 software; no hosted-service price in the repository; hardware/compute and model licenses are separate | Low with portable builds; moderate-to-high for full install, additional backends, training, or extensions | Model-dependent. The app supports many backends and does not impose one universal censorship policy. |
| Open WebUI | [GitHub repository](https://github.com/open-webui/open-webui) | Self-hosted conversational/AI interface connecting local models, OpenAI-compatible APIs, knowledge features, and agents | Hybrid | Self-hosted and designed to run offline, while supporting local Ollama and cloud APIs | Self-hosting/offline mode provides operator control; API keys and prompts go to any configured remote provider; official license has branding terms | Open-source repository with a custom Open WebUI License and prior contribution licenses; hosted enterprise/sponsor offerings exist, but no single universal end-user price is established in the cited README | Moderate: Python or Docker install, persistence, optional GPU, model/backend configuration | Model/provider dependent. Interface does not define a universal refusal policy. |
| Jan | [GitHub repository](https://github.com/janhq/jan) | Open-source ChatGPT alternative for local models, assistants, MCP, and an OpenAI-compatible local server | Hybrid | Local models and local server by default, with documented OpenAI/Anthropic/Mistral/Groq/other cloud integrations | “Everything runs locally when you want it to”; privacy therefore depends on whether a cloud provider is enabled | Apache-2.0 software; local usage has no software subscription stated in the repository; cloud providers may charge | Low for desktop downloads; higher for source builds and engine variants | Model/provider dependent. No Jan-wide censorship policy verified. |
| AnythingLLM | [GitHub repository](https://github.com/Mintplex-Labs/anything-llm) | Local-first AI workspace for document chat/RAG, agents, vector databases, multi-user workspaces, and provider routing | Hybrid, with local-by-default desktop/self-hosting and optional hosted/cloud providers | Local models and built-in local engine are supported; Docker/cloud deployments and many remote providers are also documented | Local-by-default and self-hosting support operator control; remote LLM, embedding, vector, or hosted deployment choices can move data off-device | MIT-licensed repository; desktop/local software has no repository price stated; hosted instance and external providers/cloud infrastructure may be paid | Low-to-moderate desktop setup; moderate for Docker, multi-user, RAG, and provider configuration | Model/provider dependent. RAG workspace does not itself determine model refusal behavior. |
| Hugging Face model ecosystem | [Hub documentation](https://huggingface.co/docs/hub/index) | Model, dataset, Space/app, container, storage, collaboration, and inference ecosystem; not one local app | Hybrid ecosystem | Remote Hub hosting, browser Spaces, Inference Providers, and downloadable artifacts for local use; private repos and self-hosting downstream are possible | Model cards/dataset cards, access controls, tokens, private repos, and malware scanning are documented; privacy varies by public/private repo and by downstream inference route | Public repositories coexist with paid/private/organization/storage/inference offerings; each model/dataset/app has its own license and terms | Variable: browsing is easy; selecting licenses, formats, runtimes, and hardware for local use can be advanced | Model/provider/content dependent. The Hub hosts many models with different training and refusal choices; the Hub itself is not a single model policy. |
| Unsloth | [GitHub repository](https://github.com/unslothai/unsloth) | Run and fine-tune LLM, diffusion, embedding, audio/video, and related models efficiently; Desktop, Studio, and Core modes | Local-first hybrid | Desktop/Core/Studio run locally; documented LAN, Cloudflare secure remote access, Docker, and cloud-provider connections make hybrid use possible | Local execution, sandboxing, password-protected remote exposure, and operator-selected connections are documented; remote access or cloud APIs change the trust boundary | Apache-2.0 repository; no universal software price is stated in the cited README; cloud GPUs/providers and connected subscriptions can cost separately | Moderate: desktop is easiest; Core/Docker/GPU setup and fine-tuning are more involved | Model/provider dependent. Fine-tuning can alter a model's behavior, but Unsloth does not impose a universal censorship policy. |

## Detailed verification notes

### Ollama

The official site describes Ollama as a way to “run locally or in the cloud” and calls local use its most private option. It lists local model execution, an API-oriented developer use case, and an individual plan with $0 local use, no subscription, and no service fees. The same page states that cloud models are billed per token and lists Pro at $16.67/month billed annually or $20 monthly, and Max at $100/month. [1]

The local/cloud split is therefore hybrid rather than purely local. Local inference keeps the runtime on the operator's machine, while cloud model requests have a provider boundary. Ollama's security page language about models “that don't refuse the work” is a product-marketing claim for a use case, not evidence that every model available through Ollama is uncensored. Model weights and model licenses remain separate from Ollama.

**Uncertainty:** The fetched official homepage did not expose a repository license or a complete technical privacy policy. Do not add a license or stronger telemetry claim to the catalog without a separate official source.

### LM Studio

The current official homepage presents LM Studio Bionic as an agent for work and code. It says the product is “natively local,” lets users download local LLMs in the app, and uses MLX and llama.cpp under the hood. It also says voice and audio are processed locally and never leave the device. The page separately says LM Studio cloud services use zero data retention and advertises frontier open models, so the current product should be tagged hybrid rather than local-only. [2]

The official homepage does not provide a complete general pricing schedule or an explicit software license in the retrieved material. It is safe to record local-first operation and optional cloud features. It is not safe to infer that all features are free, that the app is open source, or that cloud use has no charge.

**Uncertainty:** “LM Studio” is currently presented through the Bionic product page, which may represent a product transition from the older desktop positioning. Versioned catalogs should preserve the access date and re-check product naming and price terms on future updates.

### llama.cpp

The official repository labels llama.cpp “LLM inference in C/C++,” lists the MIT license, and says its goal is LLM/MLLM inference with minimal setup and high performance across a wide range of hardware, locally and in the cloud. It documents prebuilt binaries, source builds, Docker, model download from Hugging Face, a CLI, and an OpenAI-compatible server. [3]

This is an inference project rather than a model marketplace or hosted provider. Its normal use is local, but a user can deploy the server on a cloud machine. Privacy and control depend on how the operator hosts the server and where the model files came from. Setup is more technical than an end-user desktop app because build options, hardware backends, quantization/model format, and server exposure are explicit choices.

### KoboldCpp

The official repository describes KoboldCpp as free/open-source software for running GGUF models on a user's own computer, with a built-in KoboldAI Lite web UI and local API. It ships as a standalone executable for Windows, Linux, and macOS, and the repository is marked AGPL-3.0. [4]

The README documents local CPU/GPU execution, a localhost UI, external providers, Colab, RunPod, Docker, and a public Hugging Face demo. This supports a local-first, hybrid tag. The basic binary setup is easy, but model selection and hardware settings add moderate complexity. External-provider and cloud modes are separate choices that change where prompts are processed.

No product-level censorship policy is documented in the cited source. The behavior users experience depends on the selected GGUF or remote provider.

### SillyTavern

The official repository calls SillyTavern a locally installed interface for text-generation LLMs, image engines, and TTS models. It connects to local and hosted backends including KoboldCpp, Horde, Ooba, OpenAI, OpenRouter, Claude, Mistral, and others. It states that it provides no online or hosted service, does not programmatically track user data, and is free and open source under AGPL-3.0. [5]

The correct catalog distinction is “local interface, hybrid backend.” Installing the UI locally does not make a cloud API local. The hardware needed for local inference belongs to the chosen backend and model, while the UI itself requires Node.js 20 or newer. The project explicitly emphasizes user control over prompts, which supports a high-control privacy implication when paired with a local backend.

No universal refusal or censorship setting was verified for the product. Backend and model choice must be recorded separately.

### text-generation-webui / TextGen

The official repository now presents the project as “TextGen,” an open-source desktop app for local LLMs with text, vision, tool-calling, web search, UI, and API. It is marked AGPL-3.0. The README says portable builds run on Linux, Windows, and macOS, support multiple hardware backends, and are compatible with GGUF models. It also says the app is 100% offline and private, with zero telemetry, external resources, or remote update requests. [6]

Normal operation is local. The app can expose an OpenAI/Anthropic-compatible API and can be deployed remotely by an operator, but the official default setup is a local browser UI at 127.0.0.1:7860. Portable installation is relatively easy; full installation with additional backends, training, and extensions is substantially harder.

The repository URL supplied for the older name redirects to the current `oobabooga/textgen` repository. Catalog aliases should retain both names so historical references remain resolvable.

### Open WebUI

The official repository describes Open WebUI as a self-hosted platform designed to run entirely offline. It connects local models through Ollama, supports OpenAI-compatible APIs for local and cloud models, and documents Python, Docker, and desktop-app installation. [7]

This is a hybrid interface whose normal control plane is self-hosted. Offline mode and local Ollama connections keep processing under the operator's control. Cloud API keys, remote Ollama servers, external embeddings, or other integrations create remote data paths. Docker and Python installation are straightforward for technical users, but production multi-user deployment requires more configuration.

The repository lists an “Open WebUI License” and license-history files rather than a simple permissive license label. The README also links enterprise and sponsor offerings but does not state one universal end-user price. Record the license as custom/Open WebUI License and avoid calling the whole project MIT or Apache-2.0.

### Jan

The official repository describes Jan as an open-source ChatGPT alternative that runs offline on a computer. It provides downloadable desktop builds, local model downloads from Hugging Face, a localhost OpenAI-compatible API at port 1337, and cloud integrations for providers including OpenAI, Anthropic, Mistral, Groq, and others. It states that everything runs locally when desired and identifies the repository license as Apache-2.0. [8]

Jan is therefore hybrid with a local default. Desktop setup is relatively easy. Building from source is materially harder because the repository lists Node.js, Yarn, Rust, and platform-specific engine requirements. Privacy is strong in local mode and provider-dependent in cloud mode. No Jan-wide censorship policy is documented.

### AnythingLLM

The official repository calls AnythingLLM a local-first all-in-one AI application for document chat, agents, multi-user workspaces, vector databases, and document pipelines. It says the product runs locally by default, offers desktop downloads, and supports local CPU/GPU models through a built-in engine powered by Lemonade and llama.cpp. It also documents many cloud providers, Docker/cloud deployments, and a hosted instance. The repository is MIT licensed. [9]

AnythingLLM should be tagged as a hybrid RAG/workspace layer, not as a model provider. Local mode can keep the workspace and inference on the user's infrastructure. Remote LLMs, embedders, vector stores, hosted deployments, and provider routing can move some or all processing off-device. Desktop setup is designed to require little configuration; Docker, multi-user permissions, and production cloud deployment are moderate complexity.

No product-level censorship policy was verified. The selected model/provider remains the relevant source of response policy.

### Hugging Face model ecosystem

Hugging Face Hub is an ecosystem rather than one app or one inference runtime. Official documentation describes model, dataset, Space, container, storage-bucket, organization, versioning, access-control, and inference-provider features. It states that the Hub hosts models, datasets, and interactive apps, and that models and datasets can be public or private. [10]

The normal posture is hybrid. The Hub is remote hosting and collaboration, while users can download artifacts and run them locally through compatible runtimes. Spaces and Inference Providers are hosted paths. Privacy, license, and usage restrictions vary per repository and model card. The official docs explicitly discuss model cards, dataset cards, access tokens, organization access control, and malware scanning.

Cost cannot be reduced to one price. Public repositories may be free to access, while storage, inference, private organization features, Spaces hardware, and providers can have separate terms. Each model or dataset license must be checked separately. Censorship/refusal behavior is model- and provider-specific.

### Unsloth

The official repository describes Unsloth as a desktop app and toolchain to run and train models locally. It documents Desktop, Studio, and Core modes; supports local model running and fine-tuning; and lists Apache-2.0 licensing. It provides installers for Windows, macOS, Linux, Docker images, and code-based installation. [11]

Unsloth is local-first but hybrid-capable. The README documents local APIs, LAN access, Cloudflare-secured remote access, Docker, sandboxing for tool execution, and connections to cloud providers and subscriptions. Fine-tuning and full training are more demanding than ordinary local inference, so setup difficulty is moderate to high for Core/Studio GPU workflows even though Desktop lowers the entry barrier.

The official source does not establish one universal price for the software. Cloud GPU rental, external providers, or connected subscriptions may cost separately. Fine-tuning can change the behavior of a model, but Unsloth itself does not define a universal censorship policy.

## Catalog gaps to preserve

- **LM Studio:** current official page does not establish a complete price schedule or a repository/software license. Keep both fields explicitly unknown until verified from current official terms.
- **Ollama:** current official homepage establishes local/cloud pricing shape but does not, in the retrieved material, establish the project license or a full telemetry/data-retention policy for every mode.
- **Open WebUI:** use the project's custom Open WebUI License label and link the license text; do not substitute a generic open-source license.
- **All entries:** model refusal, censorship, and safety behavior are not properties of the wrapper/runtime alone. Tag them only from documented model/provider choices. The sources reviewed do not support a universal uncensored/censored label for any of these tools.
- **Versioning:** this report records the requested access date. Product names, plans, repositories, and supported backends can change; re-check official URLs before each catalog release.

## References

[1]: https://ollama.com "Ollama official homepage and plans"
[2]: https://lmstudio.ai "LM Studio Bionic official homepage"
[3]: https://github.com/ggml-org/llama.cpp "llama.cpp official GitHub repository"
[4]: https://github.com/LostRuins/koboldcpp "KoboldCpp official GitHub repository"
[5]: https://github.com/SillyTavern/SillyTavern "SillyTavern official GitHub repository"
[6]: https://github.com/oobabooga/text-generation-webui "text-generation-webui official repository URL / TextGen repository"
[7]: https://github.com/open-webui/open-webui "Open WebUI official GitHub repository"
[8]: https://github.com/janhq/jan "Jan official GitHub repository"
[9]: https://github.com/Mintplex-Labs/anything-llm "AnythingLLM official GitHub repository"
[10]: https://huggingface.co/docs/hub/index "Hugging Face Hub official documentation"
[11]: https://github.com/unslothai/unsloth "Unsloth official GitHub repository"
