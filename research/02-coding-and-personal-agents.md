# Coding and personal agents for Agent Atlas

As of **2026-12-19**, the named group separates into coding-agent software, an interoperability protocol, and self-hosted personal/computer-use agents. Most entries are software that users install and connect to a model provider; they are not hosted SaaS products by default. OpenHands and OpenCode document optional hosted or managed paths. Roo Code's official repository says its extension was shut down on 2026-05-15, so it should be cataloged as a discontinued product rather than a current recommendation.

## Compact catalog table

| Entity | Official URL | Primary use | Local/cloud posture | Privacy/control | Cost shape | Setup difficulty | Ideal user | Pattern fit | Current status on 2026-12-19 |
|---|---|---|---|---|---|---|---|---|---|
| OpenHands | [GitHub repository][1] | Coding agents, agent control center, automations | Local by default; Docker, VM, company infrastructure, or optional OpenHands Cloud/Enterprise backends | Self-hostable; workspace and credentials remain under the user's deployment choices; unsandboxed mode gives the agent full filesystem access | MIT software is free; model/provider charges apply; optional Cloud/Enterprise and infrastructure costs | Medium to high | Developers or teams wanting self-hosted coding agents plus repeatable automations | Agent Canvas, remote/always-on engineering workflows, ACP aggregation | Active; repository shows a current main branch and ongoing commits |
| Agent Zero | [GitHub repository][2] | General autonomous agent with Linux workspace, terminal, browser, desktop apps, documents, and code | Self-run in Docker or on a local/server environment; can use cloud providers or local model servers | Strong operator control through Docker/sandboxing, persistent workspaces, approval and mounting choices; source warns that real-environment access is powerful | MIT software is free; connected AI account/API or local model costs apply | Medium to high | Power users who want a general computer-use agent they can inspect and operate | Local computer-use, research, document work, coding, desktop automation | Active; repository shows a current main branch and substantial recent history |
| Cline | [GitHub repository][3] | Coding agent in IDE, terminal, desktop, JetBrains, or SDK | Runs in local clients; can call hosted providers, local Ollama/LM Studio, self-hosted, or OpenAI-compatible endpoints | Human approval is built into normal file edits and commands; auto-approve can remove that gate; provider routing determines where prompts/code go | Apache-2.0 software is free; BYO provider/API or local inference; provider usage charges apply | Low to medium | Developers who want one agent across editor, CLI, and headless automation with model choice | Human-in-the-loop coding, CI/headless runs, MCP and scheduled coding agents | Active; official repository documents CLI, desktop, extension, SDK, and current integrations |
| Roo Code | [GitHub repository][4] | VS Code-style coding agent with Code, Architect, Ask, Debug, and custom modes | Historically local extension with user-selected model providers; official repo says the extension was shut down | Open-source repo and configurable modes/MCP are documented, but service availability is discontinued | Apache-2.0 source; do not treat the former product/billing as current; the official repo directs users to ZooCode or Cline | Not applicable for new users; historical setup was medium | Existing users preserving an old installation or researchers tracking the lineage | Historical editor-agent pattern; successor comparison rather than current deployment | **Discontinued as a product**; official README states “The Roo Code Extension was shut down on May 15th.” The repository remains discoverable and lists a fork (ZooCode) and Cline as alternatives |
| Aider | [Official site][5] | Terminal pair programming against an existing or new codebase | Local terminal client; works with cloud and local LLMs and can be used from an IDE | Git-based diffs, commits, undo, and user-selected model/API; data path follows the chosen LLM endpoint | Open-source client is free; API/model inference is normally usage-based; local models shift cost to local hardware | Low to medium | Terminal-oriented developers who want transparent Git changes and broad model choice | Terminal pair programming, repo-wide edits, test/lint loops | Active/currently discoverable; official site exposes install, docs, release history, and live project metrics |
| OpenCode | [Official repository][6] and [official press facts][7] | Open-source coding agent with terminal UI, desktop, mobile, and SDK | Self-run terminal/desktop/mobile clients; can use models from any provider; optional OpenCode Console/Go managed access | MIT source and provider choice give control; plan agent is read-only by default and asks before bash; provider/Console policy determines data handling | MIT software is free; bring a provider/API, or use optional Console pay-as-you-go and Go subscriptions; official press page lists Go at $10/month, Go Plus $40/month, Go Teams $20/member/month | Low to medium | Developers wanting a modern multi-surface coding client and optional managed model billing | Local/remote terminal work, multi-agent sessions, mobile review, SDK automation | Active; official facts page lists v2.6.4 dated 2026-12-18 and the repository has a current dev branch |
| Zed + ACP | [Zed ACP page][8] and [ACP specification site][9] | Editor/agent interoperability: connect ACP-speaking agents to compatible editors | ACP supports local subprocess agents over JSON-RPC/stdio and remote agents over HTTP/WebSocket; remote support is documented as work in progress | Zed says third-party-agent use does not touch Zed servers and code is not stored/trained without consent; actual provider/agent policy still applies | ACP is an open Apache-licensed protocol; editor, agent, model, and provider costs vary; no ACP-wide price | Medium for implementers; low for users selecting a listed agent | Developers and tool builders who want editor choice without bespoke integrations | BYO agent in Zed, protocol adapters, editor portability, agent ecosystem | Active/current; Zed lists many editors and agents, and ACP documentation is live |
| OpenClaw (representative for “OpenClaw-class”) | [Official docs][10] and [GitHub repository][11] | Self-hosted personal AI assistant/gateway across chat channels, devices, tools, memory, skills, and automation | Runs on the user's hardware or server; one Gateway connects Discord, iMessage, Slack, Teams, Telegram, WhatsApp, Signal, and more; no hosted service in the middle | State, memory, and credentials live on user hardware; models and harnesses are swappable; update checks/telemetry are documented and can be disabled; channel and provider policies still matter | MIT software is free with no paid tier/hosted service; chosen model/API, messaging channels, hardware, and optional infrastructure cost extra | Medium to high | Developers, power users, and teams wanting an always-available personal or shared assistant | Personal gateway, multi-channel assistant, device actions, scheduled automation, computer-use-style workflows | Active; official docs and repository are current and describe a live release/install path |
| Hermes Agent | [GitHub repository][12] and [official docs][13] | Self-improving terminal and messaging agent with skills, memory, subagents, cron, and remote execution backends | Self-run on laptop, VPS, GPU cluster, or serverless backends; supports local, Docker, SSH, Modal, Daytona, and Vercel Sandbox; reachable through Telegram, Discord, Slack, WhatsApp, Signal, CLI, and more | MIT source, configurable providers/backends, command approval, DM pairing, and container isolation; provider and messaging-platform data policies still apply | MIT software is free; Nous Portal OAuth, other hosted providers, local models, VPS/GPU/serverless execution, and messaging costs vary | High | Technical users who want an always-on personal agent with persistent memory, self-created skills, and scheduled work | Autonomous personal agent, remote worker, skill/memory loop, messaging gateway | Active; official repository shows a current main branch, live docs, and a large recent commit history |

## Detailed verified notes

### OpenHands

OpenHands describes its current product as Agent Canvas, a self-hosted developer control center for coding agents and automations. The README says it runs locally by default and can connect to Docker containers, VMs, company infrastructure, OpenHands Cloud, or OpenHands Enterprise. It also says users can bring any LLM and use OpenHands, Claude Code, Codex, Gemini, Pi, OpenCode, or any ACP-compatible agent. [1]

The same source gives two materially different local-security modes. Running without a sandbox gives the agent full access to the installation machine's filesystem. The Docker quickstart mounts a project directory into a container and keeps state in a named volume. Catalog tag: **self-hosted control plane with optional hosted backends**, not a hosted SaaS-only coding tool.

### Agent Zero

Agent Zero's official repository describes it as an open-source AI agent with its own Linux workspace. It can research, write code, work with documents, and use a terminal, browser, and desktop apps. The project recommends Docker or another isolated environment because access to a real environment is powerful. [2]

The setup requires a supported AI account, provider API key, or local model server. The repository documents a desktop launcher, shell/server installer, Docker deployment, persistent workspace, and selectable cloud or local model. Catalog tag: **general local-first computer-use agent**. The source supports claims about autonomy and tool access. It does not support a blanket “uncensored” label; behavior depends on the connected model, prompts, tools, and safety settings.

### Cline

Cline's official repository calls it an open-source coding agent for an IDE, terminal, and desktop. It documents a VS Code extension, terminal CLI with interactive and headless modes, macOS/Windows desktop app, JetBrains plugin, and SDK. [3]

Cline documents Plan and Act modes, human approval for file edits and terminal commands, checkpoints for undo, MCP/plugin extension, multi-agent teams, scheduled agents, messaging connectors, and CI/CD headless use. It also lists hosted providers, OpenRouter, Bedrock, Azure/Vertex, Cerebras/Groq, Ollama, LM Studio, and OpenAI-compatible endpoints. Catalog tag: **BYO-model coding agent with explicit approval controls**. “Autonomous” in Cline's documentation means it can execute a multi-step task or run headlessly; it does not mean the software bypasses provider policy.

### Roo Code

Roo Code's official repository documents an editor agent with Code, Architect, Ask, Debug, and custom modes, plus code generation, refactoring, documentation, repetitive-task automation, and MCP support. [4] The same README contains a decisive lifecycle notice: “The Roo Code Extension was shut down on May 15th.” It points users to ZooCode, described as a community fork, and Cline as an alternative.

The repository metadata remains discoverable and active-looking, but the product-level notice controls catalog status. Record **discontinued product / repository retained for historical lineage**, not “active coding agent.” Do not infer current billing, marketplace availability, or support from older Roo Code pages.

### Aider

Aider's official site describes terminal AI pair programming for starting a project or working on an existing codebase. It supports cloud and local LLMs, maps a codebase, works across 100+ languages, integrates with Git, can run from an IDE, and can automatically lint and test after changes. [5]

The official quickstart installs through Python and shows model/API-key examples for DeepSeek, Anthropic, and OpenAI. The cost shape is therefore a free client plus provider or local-inference cost. Catalog tag: **transparent terminal pair programming**, with Git history and diffs as the main control pattern. The site does not support calling Aider itself a hosted service or calling it uncensored.

### OpenCode

OpenCode's repository describes an open-source coding agent with a terminal UI and a desktop beta, and its official press page adds mobile and SDK surfaces. The repository lists MIT licensing and install paths for shell/package managers. [6] [7]

OpenCode has a full-access `build` agent and a read-only `plan` agent. The plan agent denies file edits by default and asks permission before Bash commands. The official facts page says OpenCode works with models from any provider. It separately documents OpenCode Console for optional pay-as-you-go model access and OpenCode Go subscriptions. The press page lists Go at $10/month, Go Plus at $40/month, and Go Teams at $20/member/month. [7]

Catalog tag: **open coding client with broad surfaces and optional managed billing**. Because the repository and official facts page show a 2026-12-18 release, mark it active/current.

### Zed and Agent Client Protocol

Zed's ACP page positions ACP as an open standard for connecting any ACP-speaking agent to an editor. It lists Zed, JetBrains IDEs, VS Code, Neovim, Emacs, Obsidian, and other editors, plus agents such as Cline, OpenCode, OpenHands, Claude Agent, Codex CLI, Gemini CLI, and many others. [8]

The ACP specification site defines the protocol as communication between code editors/IDEs and coding agents. It supports local agents as editor-launched subprocesses communicating over JSON-RPC/stdio, and remote agents over HTTP/WebSocket. The site says full remote support is still a work in progress. [9]

Zed states that third-party agents connected through ACP do not send code to Zed servers and that Zed does not store or train on code without explicit consent. This is a Zed-side statement, not a guarantee about every ACP agent or model provider. Catalog tag: **interoperability layer**, not an agent or hosted coding product by itself.

### OpenClaw and the “OpenClaw-class” label

“OpenClaw-class” is ambiguous as a category name. A current, verifiable representative is the project named **OpenClaw**, documented at docs.openclaw.ai and github.com/openclaw/openclaw. Its official docs call it an open-source AI assistant on the user's own hardware, available through existing chat apps. [10] [11]

OpenClaw's architecture is a local Gateway that handles sessions, tools, events, and channel connections. The docs and repository list multi-channel messaging, memory, skills, cron/webhooks, multi-agent routing, device nodes, and web control UI. The repository says state, memory, and credentials live on user hardware, while prompts go to the configured model provider and chat platforms. It also documents a daily update check enabled by default, telemetry details, and the opt-out setting `update.checkOnStart: false`. [11]

The source says OpenClaw has no paid tier, hosted service, or token and is MIT licensed. That does not make model inference free. Users still pay for or operate the selected model provider, messaging channels, hardware, and any remote infrastructure. Catalog tag: **self-hosted personal-agent gateway**. Do not label it “uncensored”: the software enables user-controlled model/provider selection and tool policies, while response restrictions depend on the chosen model and configuration.

### Hermes Agent

Hermes Agent's official README calls it a self-improving AI agent built by Nous Research. It documents a learning loop that creates and improves skills, persistent memory and session search, cross-session user modeling, cron scheduling, isolated subagents, and terminal backends ranging from local and Docker to SSH, Modal, Daytona, and Vercel Sandbox. [12]

Hermes can be used through a terminal UI or a gateway connected to Telegram, Discord, Slack, WhatsApp, Signal, and other interfaces. The README says users can run it on a $5 VPS, a GPU cluster, or near-idle-cost serverless infrastructure, and can select Nous Portal, OpenRouter, OpenAI, their own endpoint, or other providers. Its documentation index includes security topics such as command approval, DM pairing, and container isolation. [12] [13]

Catalog tag: **autonomous personal agent with persistent skill/memory loop and remote execution**. The software supports unattended work and self-improvement mechanisms, but “self-improving” describes its skill/memory workflow rather than unrestricted model behavior. Provider safeguards and configured approval/isolation policies remain relevant.

## Practical pattern tags

- **Editor/terminal coding agents:** Cline, Aider, OpenCode, and historically Roo Code.
- **Self-hosted coding-agent control plane:** OpenHands.
- **General computer-use and local workspace:** Agent Zero.
- **Protocol/interoperability:** Zed + ACP.
- **Personal multi-channel gateway:** OpenClaw.
- **Always-on personal agent with skills, memory, and scheduling:** Hermes Agent.
- **Model/provider independence:** Cline, Aider, OpenCode, OpenHands, Agent Zero, OpenClaw, and Hermes all document multiple provider or local-model paths. That is a control and deployment property, not proof that every model is unrestricted.
- **Hosted SaaS distinction:** OpenHands documents optional Cloud/Enterprise infrastructure; OpenCode documents optional Console/Go services. The other entries in this catalog are primarily user-run software or protocol components, though they can call hosted model APIs or be deployed on rented servers.

## References

[1]: https://github.com/OpenHands/OpenHands "OpenHands official GitHub repository"
[2]: https://github.com/agent0ai/agent-zero "Agent Zero official GitHub repository"
[3]: https://github.com/cline/cline "Cline official GitHub repository"
[4]: https://github.com/RooCodeInc/Roo-Code "Roo Code official GitHub repository"
[5]: https://aider.chat/ "Aider official website"
[6]: https://github.com/anomalyco/opencode "OpenCode official GitHub repository"
[7]: https://opencode.ai/press "OpenCode official press and product facts"
[8]: https://zed.dev/acp "Zed official Agent Client Protocol page"
[9]: https://agentclientprotocol.com/ "Agent Client Protocol official documentation"
[10]: https://docs.openclaw.ai/ "OpenClaw official documentation"
[11]: https://github.com/openclaw/openclaw "OpenClaw official GitHub repository"
[12]: https://github.com/NousResearch/hermes-agent "Hermes Agent official GitHub repository"
[13]: https://hermes-agent.nousresearch.com/docs/ "Hermes Agent official documentation"
