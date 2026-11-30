# OpenBuddy project scope

## Purpose

OpenBuddy is a lightweight animated terminal companion for OpenCode. It renders an original character in the OpenCode TUI and changes its expression or pose in response to real session and tool activity.

## Current phase

The project is in visual prototyping. The current character direction is a frog, with three temporary silhouettes (`round`, `tree`, and `pond`) available in the standalone preview. The preferred direction is now the small, symmetric tree frog in the user’s `example.txt`: four lines, green body, and separately colored eyes. The tree prototype is the default. These are comparison sketches, not a final art direction. Do not treat any silhouette as approved until the user chooses or requests revisions.

## In scope

- TypeScript implementation using the official OpenCode TUI plugin API supported by the installed version.
- Terminal-character and color-based original pixel art.
- A small sidebar or footer contribution and reactions to real OpenCode events.
- Low-cost timers and explicit cleanup of timers and event listeners.
- A standalone terminal preview that works without launching OpenCode.
- Configuration, installation, and uninstall guidance that does not change global OpenCode files on the user's behalf.
- Iterative character and animation prototypes for user review before committing to a visual direction.

## Planned behavior

The intended full set of moods is idle, sleeping, thinking, coding, command execution, waiting for permission, error, and victory dance. Occasional idle personality animations may be added after the visual direction is approved.

## Out of scope

- Additional LLM calls or network requests for character behavior.
- Editing the user's installed OpenCode binary, global config, or plugin setup without explicit approval.
- Unrelated OpenCode UI changes or general-purpose pet frameworks.
- Finalizing character art or adding the full animation set before the user has reviewed the prototypes.

## Compatibility and implementation notes

- Inspect the installed OpenCode version and its bundled plugin declarations before changing integration code.
- The inspected environment runs OpenCode 1.19.0, whose TUI API differs from the current `@opencode/plugin/tui` documentation. Keep compatibility claims version-specific and verify API names against the installed package.
- Keep rendering local and inexpensive. Avoid polling when events can represent state changes; clean up every subscription and timer on plugin disposal.
- Keep the preview independent from the OpenCode runtime so visual sketches can be compared quickly.

## Review checkpoints

1. Select or revise the frog silhouette and palette.
2. Refine the chosen idle/thinking/victory animation in the preview.
3. Add the remaining event-driven moods and random idle personality only after the visual direction is approved.
4. Validate installation behavior for the target OpenCode version before publishing or enabling it.
