# Agent Atlas catalog research: orchestration and gateways

Snapshot date: 2026-12-19. The rows below contain only facts verified from official project documentation, repositories, or pricing pages. “Pattern fit” is a catalog classification derived from the documented product shape.

## Compact catalog table

| Project | Official URL | Primary pattern | Core purpose | Local / cloud posture | Privacy / control | Cost shape | Setup difficulty | Ideal user | Pattern fit |
|---|---|---|---|---|---|---|---|---|---|
| n8n | [n8n docs](https://docs.n8n.io/choose-how-to-use-n8n/) | Visual automation and AI workflow platform | Build and run visual workflows, integrations, agents, and automations | n8n Cloud is fully managed; Self-hosted runs on the user’s infrastructure | Self-hosted gives deployment/configuration control; Cloud delegates hosting, updates, and scaling to n8n | Cloud plans are priced by monthly workflow executions; self-hosted Community is free, with paid Business/Enterprise editions | Low on Cloud; medium to high self-hosted | Operators, automation builders, technical teams, and organizations needing integrations | Visual workflow builder; automation platform |
| Flowise | [Flowise docs](https://docs.flowiseai.com/) | Visual LLM and agent builder | Build AI agents and LLM workflows through a visual development platform | Open-source local/self-hosted deployment plus Flowise Cloud and cloud-provider deployment guides | Self-hosting keeps the instance and data under the operator’s control; Cloud reduces infrastructure work and control | Open-source self-hosting has infrastructure/API costs; Flowise Cloud has subscription plans, with fees billed monthly or annually | Low to medium Cloud; medium to high self-hosted | Developers and teams prototyping or shipping visual LLM/agent apps | Visual workflow builder; app platform |
| Dify | [Dify self-host deployment](https://docs.dify.ai/en/self-host/deploy/overview) | LLM application platform | Build, publish, and operate AI apps, chatflows, workflows, agents, knowledge/RAG, and APIs | Dify runs anywhere Docker runs, including a laptop, on-prem server, or cloud VM; Dify Cloud is a managed option | Self-hosting keeps the platform in the chosen environment; hosted plans add managed collaboration, quotas, and support | Cloud has a free Sandbox and paid per-workspace Professional/Team plans; model-provider charges can remain separate when using own API keys; self-hosting adds infrastructure and model/provider costs | Medium: Docker Compose is straightforward, but the platform has multiple services and storage/provider settings | Product teams and developers building deployable AI apps with visual workflows and RAG | App platform; visual workflow builder |
| CrewAI | [CrewAI installation and deployment](https://docs.crewai.com/v1.15.50/en/installation) | Python multi-agent framework plus deployment products | Define agents, crews, and Flows for multi-agent work and production orchestration | The Python framework runs locally or on user infrastructure; CrewAI AMP is SaaS; CrewAI Factory is containerized self-hosted enterprise deployment | Local/Factory deployments retain infrastructure and security control; AMP delegates managed infrastructure, updates, and scaling | Open-source framework is installed locally; AMP/Factory enterprise offerings are sales-led in the cited docs, with no public price verified here | Medium to high for code-based projects; AMP lowers deployment operations | Python developers building structured multi-agent systems and production Flows | Code framework; multi-agent framework; hosted deployment platform |
| AutoGen / AG2 | [AG2 repository](https://github.com/ag2ai/ag2) and [Microsoft AutoGen archive](https://github.com/microsoft/autogen) | Multi-agent framework family, with a material project split | AG2 builds agents and multi-agent cooperation; Microsoft AutoGen is an archived framework for multi-agent AI applications | AG2 is an open-source Python package intended to run in the developer’s environment; archived Microsoft AutoGen also ran locally and included AutoGen Studio | Self-hosting gives the operator control, but Microsoft AutoGen is archived and no longer receives bug/security fixes; AG2 is the active community project in the cited repository | AG2 and archived AutoGen are open-source packages; no official hosted pricing was verified for AG2 in the cited sources | Medium to high: Python, provider configuration, and agent orchestration are code-first | Developers maintaining AG2/AutoGen systems or building code-first multi-agent applications | Code framework; multi-agent framework |
| LangGraph | [LangGraph product page](https://www.langchain.com/langgraph) | Low-level agent runtime and durable workflow framework | Build stateful, controllable agent workflows with memory, streaming, human-in-the-loop, and single- or multi-agent control flows | LangGraph is an MIT-licensed library that can run in the user’s environment; LangSmith Agent Server offers managed Cloud, Hybrid, and Fully Self-Hosted deployment modes | Library and self-hosted modes provide application/data-plane control; Hybrid keeps the data plane in the user’s VPC; Cloud delegates operations to LangSmith | The library is free/open source; hosted Agent Server is part of paid LangSmith Plus/Enterprise plans, with usage/seat pricing on LangChain’s pricing page | High relative to visual builders: code-first and low-level, with more architectural responsibility | Engineers who need explicit state, durable execution, approvals, and custom agent control | Code framework; agent workflow runtime |
| LiteLLM | [LiteLLM AI Gateway](https://docs.litellm.ai/docs/simple_proxy) | Unified model gateway/proxy | Present one OpenAI-compatible endpoint across 100+ LLM providers, MCP tools, and A2A agents, with keys, budgets, routing, guardrails, logging, and spend tracking | The open-source gateway is self-hosted; LiteLLM Enterprise runs in the customer’s cloud/VPC | Gateway traffic and Enterprise prompts/responses can remain in the customer environment; Enterprise adds SSO, audit logs, RBAC, secrets, and support | Open-source gateway is self-hosted; Enterprise is license-key, sales-led, and usage/deployment-size priced; underlying model-provider charges remain separate | Medium: quickstart is simple, but production requires deployment, Postgres, auth, provider setup, and operations | Platform/ML teams standardizing model access, governance, routing, and spend | Gateway/proxy; model infrastructure |

## Detailed verified notes

### n8n

n8n describes two primary deployment options: fully managed n8n Cloud and Self-hosted on the operator’s infrastructure. Its own comparison says Cloud needs no installation and n8n handles hosting, updates, and scaling, while self-hosting requires setup and infrastructure management but gives full deployment/configuration control. The same page calls the self-hosted Community edition free with almost the complete feature set. [1]

n8n is a visual workflow product rather than a code-only agent framework. The current pricing page says every plan includes unlimited users and workflows and all integrations, while billing is based on monthly workflow executions rather than per-step operations. Cloud plans shown there are Starter, Pro, and Enterprise; self-hosted offerings include Community, Business, and Enterprise. [2]

The practical boundary is operational. Cloud is the fast path for users who do not want to operate infrastructure. Self-hosting is the control path for custom deployment, local infrastructure, and free Community use, while paid self-hosted editions unlock features such as SSO, environments, projects, and Git version control. [1] [2]

### Flowise

Flowise’s official documentation calls it an open-source generative-AI development platform for building AI agents and LLM workflows. Its getting-started guide supports local installation with npm, Docker Compose, or a Docker image, and opens a local instance at `http://localhost:3000`. [3]

The same guide states that self-hosting requires more technical skill for instance setup, database backup, and maintenance, and recommends Flowise Cloud for users who only want to use the web app. The deployment guide describes a platform-agnostic architecture and lists both modern managed cloud providers and established providers such as AWS, Azure, GCP, and Kubernetes. [3] [4]

Flowise’s official terms say fees are billed monthly or annually depending on the selected plan. The official product site presents hosted Free and paid plans, but the exact hosted price was not used in this catalog because the accessible first-party pricing result was not stable enough to quote as a versioned figure. The verified cost boundary is that local OSS use shifts cost to infrastructure, maintenance, and model/API providers, while Flowise Cloud shifts infrastructure operations to a subscription service. [5]

### Dify

Dify describes itself as an AI agent management platform and its Cloud pricing page exposes visual workflow building, chatbots/text generation, AI agents, knowledge bases, APIs, app publishing, and app logs as platform features. [6] [7]

The self-host deployment documentation states that Dify runs anywhere Docker runs, including a laptop, on-premises server, or cloud VM. It recommends Docker Compose as the starting path and also documents source-based deployment, configuration of ports/storage/vector stores, and enterprise Kubernetes deployment. [6]

Dify Cloud’s verified pricing shape is workspace-based. The page lists a free Sandbox with quotas such as 500 app runs per month, one team member, and up to five apps. It lists paid Professional and Team workspaces with annual and monthly billing options, more members/apps/storage, and higher or unlimited run limits. The same page says users can use their own provider API key after included AI credits, with provider charges applying separately. [7]

The practical boundary is that self-hosting provides control over where Dify’s platform services, storage, and configuration run, while Cloud provides the managed workspace, collaboration, quotas, and support model. Neither mode removes the need to account for model-provider usage when the application calls external models. [6] [7]

### CrewAI

CrewAI’s installation documentation describes a code-first Python workflow. It requires Python 3.10 or newer and below 3.14 in the cited version, uses the `uv` tool for installation, and scaffolds projects with the `crewai` CLI. The docs’ production pattern is a Flow that owns state and execution order while agents perform work inside a crew. [8] [9]

The official enterprise section separates two deployment products. CrewAI AMP is SaaS with automatic updates, managed infrastructure, and scaling. CrewAI Factory is a containerized deployment for the customer’s infrastructure, supports hyperscalers and on-premises deployments, and integrates with existing security systems. [8]

The open-source framework itself is installed and run locally, with API/model-provider keys configured by the user. The cited official docs do not publish AMP or Factory prices; they direct enterprise users to an enterprise-options form. Therefore the verified cost shape is local software plus provider/infrastructure costs for self-managed use, and sales-led hosted or enterprise deployment for AMP/Factory. [8]

### AutoGen and AG2

“AutoGen” is no longer one current project name. Microsoft’s official repository now labels AutoGen archived and no longer maintained. It says Microsoft is not providing bug fixes, security fixes, new features, or support, and directs new users to Microsoft Agent Framework. The repository still documents the historical Python framework, AutoGen Studio, and local installation paths. [11]

AG2 is the separate active project represented by the `ag2ai/ag2` repository. Its description says “AG2 (formerly AutoGen)” and identifies it as an Apache-2.0 open-source AgentOS/framework for building agents and multi-agent cooperation. The README states that AG2 v1.0 uses `pip install ag2` and `import ag2`, while the original `autogen.*` namespace and classic classes moved to a separately maintained `ag2-classic` repository and are installed as `ag2-classic`. [10]

The naming boundary is important for catalog consumers. AG2 v1.0 is not a drop-in upgrade from the classic AutoGen namespace. Existing `import autogen` applications belong to AG2 Classic, while new AG2 code uses the `ag2` package and its newer protocol/network model. Microsoft AutoGen is a historical/archived project, not the current Microsoft recommendation. [10] [11]

Both projects are code-first and locally deployable. No official hosted pricing or managed AG2 cloud offering was verified in the cited first-party materials, so the catalog records open-source/self-managed cost only and does not invent a hosted plan. Model API or infrastructure costs remain separate.

### LangGraph

LangGraph’s official product page calls it an agent runtime and low-level orchestration framework. It documents human-in-the-loop control, customizable single-agent and multi-agent workflows, built-in memory, and token streaming. [12]

LangGraph is explicitly described as an MIT-licensed open-source library and free to use. The library can be deployed as part of an application on the developer’s infrastructure. The same official page describes LangSmith Agent Server deployment options: Cloud is fully managed with automatic updates and no maintenance; Hybrid uses a SaaS control plane with a self-hosted data plane and says no data leaves the user’s VPC; Fully Self-Hosted runs the agent entirely on the user’s infrastructure. [12]

The hosted boundary is therefore distinct from the open-source library. LangGraph remains the code/runtime layer, while LangSmith provides managed deployment, observability, and operational services. The page says Agent Server is available in LangSmith Plus and Enterprise plans; LangChain’s official pricing page is the source for current seat/usage pricing rather than the LangGraph library page. [12] [13]

### LiteLLM

LiteLLM’s official gateway documentation defines the AI Gateway as a self-hosted server that gives applications one OpenAI-compatible endpoint for 100+ LLM providers, MCP tools, and A2A agents. It documents virtual keys, per-key/team/project budgets and rate limits, spend tracking, load balancing, fallbacks, retries, guardrails, logging, and an Admin UI. [14]

The quickstart is operationally concrete: the gateway can be started locally with the project’s shell installer and opened at `http://localhost:4000/ui`. Production setup uses Docker, Helm, or Terraform and a Postgres database, followed by provider/model setup, client connection, authentication, and spend controls. [14]

LiteLLM Enterprise is described in the official docs as the same open-source Gateway image plus SSO/SCIM, audit logs, delegated administration, secret managers, multi-region deployment, and support. It runs in the customer’s cloud, and the page states that prompts and responses do not leave the customer’s environment. Enterprise uses a license key, is priced according to deployment size, and is obtained through sales; the underlying model-provider bill is separate. [15]

The practical boundary is governance and operations. OSS LiteLLM provides the gateway and policy primitives for self-managed deployment. Enterprise adds licensed identity, audit, administrative, support, and multi-region capabilities without moving the gateway data plane into a vendor-hosted shared service. [14] [15]

## Catalog interpretation

The group contains four distinct layers. n8n and Flowise are visual builders. Dify is a fuller AI application platform that also includes a visual workflow builder. CrewAI, AG2, and LangGraph are code frameworks, with CrewAI and AG2 explicitly centered on multi-agent coordination and LangGraph centered on low-level stateful agent workflows. LiteLLM is infrastructure between applications and model providers, not an agent builder.

Self-hosting consistently means the operator supplies infrastructure, upgrades, secrets, security controls, backups, and model/provider connectivity. Hosted offerings trade some deployment control for managed operations, collaboration, support, and subscription or usage billing. LangGraph Hybrid and LiteLLM Enterprise are intermediate patterns: a hosted control or licensing layer can coexist with a customer-controlled data plane.

## References

[1]: https://docs.n8n.io/choose-how-to-use-n8n/ "Choose how to use n8n"
[2]: https://n8n.io/pricing/ "n8n Plans and Pricing"
[3]: https://docs.flowiseai.com/getting-started "Flowise Get Started"
[4]: https://docs.flowiseai.com/configuration/deployment "Flowise Deployment"
[5]: https://flowiseai.com/terms "Flowise Terms of Service"
[6]: https://docs.dify.ai/en/self-host/deploy/overview "Dify Deploy"
[7]: https://dify.ai/pricing/dify-cloud "Dify Cloud Pricing"
[8]: https://docs.crewai.com/v1.15.50/en/installation "CrewAI Installation"
[9]: https://docs.crewai.com/v1.15.52/en/quickstart "CrewAI Quickstart"
[10]: https://github.com/ag2ai/ag2 "AG2 repository"
[11]: https://github.com/microsoft/autogen "Microsoft AutoGen repository"
[12]: https://www.langchain.com/langgraph "LangGraph"
[13]: https://www.langchain.com/pricing "LangSmith Plans and Pricing"
[14]: https://docs.litellm.ai/docs/simple_proxy "LiteLLM AI Gateway"
[15]: https://docs.litellm.ai/docs/enterprise "LiteLLM Enterprise"
