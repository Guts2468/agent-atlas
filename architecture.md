# Agent Atlas — Architecture & Design

## Design Movement
**Editorial cartography / field-notes interface**: a warm paper-like surface, high-contrast ink typography, and cobalt + vermilion route markers make the product feel like a hand-drawn atlas for a changing technical landscape.

Alternative styles considered: neon control room (<0.10); quiet monochrome research notebook (<0.10); playful 3D toybox (<0.10).

## Core principles
1. **Orient before optimizing** — give users a mental model before asking them to choose.
2. **Options over verdicts** — results are a useful set of paths, with tradeoffs visible.
3. **Technical, not intimidating** — use plain language with small “why this matters” cues.
4. **Progress feels physical** — numbered waypoints, route lines, and growing confidence markers make the long flow feel tangible.

## Color philosophy
A bone-white paper base keeps reading calm; ink navy carries most text; cobalt marks the recommended route; vermilion adds warmth and flags exploratory detours; mint signals “good fit.” The ownable brand color is **Atlas Cobalt #3158C8**.

## Layout paradigm
A staggered editorial layout: the left rail acts as a map legend while the main content advances as a sequence of cards and route nodes. Avoid generic centered dashboard grids; let diagrams and asymmetrical callouts create the rhythm.

## Signature elements
- Tiny route-number circles with a cobalt line connecting them.
- “Field note” callout cards with ruled lines and hand-marked labels.
- Recommendation cards with a visible “why it surfaced” strip.

## Interaction philosophy
Every selection should feel reversible and low-stakes. Use one clear question at a time with visible answer counts, then let users jump back through the map. Results should invite comparison, not close the conversation.

## Animation
Use short ease-out transitions for card changes and subtle line-draw effects for route diagrams. Avoid looping motion; diagrams can gently pulse once when entering view. Respect reduced motion.

## Typography system
Use Georgia / system serif for display headlines and Inter / system sans for interface copy. Large editorial headlines are tight and confident; labels are uppercase with generous tracking; body copy is compact with a 1.55 line-height.

## Brand essence
A field guide for choosing your next AI collaborator — for curious builders, operators, and teams who want to see the whole map before picking a route. Personality: **curious, grounded, generous**.

## Brand voice
Headlines sound like a smart friend with a map: “Find your best next move.” CTAs are active and non-hyped: “Start the route” and “Show me the options.”

## Wordmark & logo
A compact “AA” compass mark: two offset cobalt chevrons inside a circle, paired with the Agent Atlas wordmark in editorial serif.

## Signature brand color
Atlas Cobalt #3158C8.

## Data architecture
The recommendation pool lives in one versioned JSON file at `client/src/data/agent-catalog.json`. Each record carries a primary pattern, fit signals, practical comparison tags, status, source URL, and verification date. The UI imports the catalog directly so refreshing the dataset does not require rewriting the recommendation cards.

The questionnaire now has 15 waypoints. The final four ask about model exploration, creative making, favorite computer rabbit holes, what a user would show a friend, and comfort with the edge of the map. These answers use the same fit-signal scoring path as the work and privacy questions.

Censorship posture is represented as a catalog field with a companion note. Tools that are wrappers, runtimes, UIs, or frameworks are marked model/provider-dependent rather than being assigned a universal refusal label. Lower-refusal services and behavior-editing techniques are kept as distinct entries with explicit status and tradeoff notes.
