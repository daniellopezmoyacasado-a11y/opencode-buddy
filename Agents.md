# OpenBuddy project scope

## Purpose

OpenBuddy is a lightweight animated terminal companion for OpenCode. It renders an original character in the OpenCode TUI and changes its expression or pose in response to real session and tool activity.

## Current phase

The project is in visual prototyping. The approved direction is one small, symmetric tree frog based on the user’s `example.txt`, with a green body and separately colored eyes. Keep the design easy to revise as the user reviews it. The sidebar also includes a lightweight system and tamagotchi dashboard.

## In scope

- TypeScript implementation using the official OpenCode TUI plugin API supported by the installed version.
- Terminal-character and color-based original pixel art.
- A small sidebar or footer contribution and reactions to real OpenCode events.
- Local CPU/RAM sampling, active execution count, and persisted daily progression.
- Explicit task and bug-fix slash commands that award XP; do not infer completion from tool activity.
- Daily token usage and a bounded, gradually increasing hunger target that does not penalize the user.
- Low-cost timers and explicit cleanup of timers and event listeners.
- A standalone terminal preview that works without launching OpenCode.
- Configuration, installation, and uninstall guidance that does not change global OpenCode files on the user's behalf.
- Iterative character and animation refinements for user review.

## Planned behavior

The implemented moods are idle, sleeping, thinking, coding, reading, command execution, waiting, permission, error, and victory dance. Idle personality animations include blinking, glancing around, and stretching.

Progression levels are Novice, Intermediate, Advanced, Expert, Master, and Legendary. `/buddy-done` awards 25 XP; `/buddy-bugfix` awards 75 XP total. Token hunger counts usage reported by model steps and resets its daily counter at local midnight. The target grows by about 250 tokens per day with stable daily variation and a 30,000-token cap.

## Out of scope

- Additional LLM calls or network requests for character behavior.
- Editing the user's installed OpenCode binary, global config, or plugin setup without explicit approval.
- Unrelated OpenCode UI changes or general-purpose pet frameworks.
- Treating prototype character art as final without user review.

## Compatibility and implementation notes

- Inspect the installed OpenCode version and its bundled plugin declarations before changing integration code.
- The inspected environment runs OpenCode 1.19.0, whose TUI API differs from the current `@opencode/plugin/tui` documentation. Keep compatibility claims version-specific and verify API names against the installed package.
- Keep rendering local and inexpensive. CPU/RAM are sampled every two seconds; clean up every subscription and timer on plugin disposal.
- Keep the preview independent from the OpenCode runtime so visual sketches can be compared quickly.

## Review checkpoints

1. Refine the tree frog silhouette and palette.
2. Refine the chosen idle/thinking/victory animation in the preview.
3. Add and refine event-driven moods and idle personality in response to user direction.
4. Validate installation behavior for the target OpenCode version before publishing or enabling it.
