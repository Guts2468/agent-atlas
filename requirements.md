# Agent Atlas — Requirements

## Product purpose
Agent Atlas helps people discover the ideal AI agent harness or agent app for their needs through a long-but-approachable questionnaire, visual workflow explanations, concrete examples, and multiple personalized options.

## Confirmed experience
- Welcoming landing experience explaining that results are multiple options, not a single prescription.
- Multi-step questionnaire with easy answer choices covering goals, tasks, technical comfort, autonomy, integrations, privacy, deployment, budget, collaboration, and experimentation.
- Visible progress and lightweight interactions that make a long questionnaire feel manageable.
- Interactive workflow maps/diagrams explaining hosted apps, local tools, agent harnesses, and multi-agent setups.
- Example scenarios and use cases.
- Recommendation engine producing a small varied set of suitable options with fit explanations.
- Recommendation cards comparing strengths, tradeoffs, setup difficulty, privacy, extensibility, and ideal user profile.
- Results experience with next steps, alternative paths, and the ability to revisit or adjust answers.

## Constraints
- Use only the confirmed design direction; do not add unrelated product scope.
- Public, client-side experience; no login or database is needed for this first version.
- Surface mainstream and less-mainstream options.

## Catalog expansion
- Maintain one versioned JSON catalog at `client/src/data/agent-catalog.json`.
- The catalog exposes `version`, `lastUpdated`, `lastUpdatedLabel`, source policy, pattern definitions, and option records.
- Each option includes cost, local/cloud posture, privacy/control, censorship posture, setup difficulty, ideal user, pattern, fit signals, source URL, verification date, and status.
- Include mainstream, local-first, open-model, creative-generation, orchestration, coding-agent, personal-agent, and refusal-suppression research paths.
- Keep archived or discontinued projects discoverable but do not recommend them as active starting points.

## Off-spectrum discovery
- Add four questions about computer hobbies, model rabbit holes, creative making, show-and-tell capabilities, and appetite for edge-of-map tools.
- These answers must steer the same recommendation engine toward less-mainstream catalog options.

## Publishing
- Publish the current checkpoint so the site has a shareable public URL.
