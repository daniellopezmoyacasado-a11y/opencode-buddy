# OpenBuddy

OpenBuddy is a small, original pixel-style terminal companion for OpenCode. This visual prototype focuses on frogs, with three temporary silhouettes to compare before choosing a final design. It renders in the session sidebar footer and reacts to thinking and completed assistant steps.

## Compatibility

The installed OpenCode version is **2.4.3**. OpenBuddy uses the current `@opencode/plugin/tui` API, a `sidebar.footer` slot, typed session events, and the cleanup function returned from `setup`. See the [official TUI plugin docs](https://opencode.ai/docs/build/plugins/cli/).

## Preview

Requires Bun, already present in the inspected environment:

```sh
bun run preview.ts
bun run preview.ts round victory
bun run preview.ts --play tree
```

The default preview prints all three frog silhouettes in all three prototype moods. The styles are `round`, `tree`, and `pond`. Pass `--play` for a looping terminal animation (Ctrl+C exits). No OpenCode process is needed.

## Project-local installation

Copy this project directory to `.opencode/plugins/openbuddy` in the project where you want the pet. OpenCode discovers plugins in that project directory, so this does not require changing your global OpenCode configuration. Keep the directory name `openbuddy`; the package exports its TUI entry point through `./tui`.

To select a frog silhouette when registering OpenBuddy as a CLI-only plugin, the current CLI docs support an options object in `cli.json`:

```json
{
  "plugins": [
    {
      "package": "/absolute/path/to/openbuddy",
      "options": { "frogStyle": "tree" }
    }
  ]
}
```

`cli.json` is a global CLI settings file; edit it only if you want OpenBuddy active across projects. The default style is `tree`, a symmetric nine-column, four-line frog based on `example.txt`, with a green body and cream eyes. This repository does not edit the installed OpenCode files or any global configuration. The current docs describe plugin loading and CLI options in [CLI plugins](https://opencode.ai/docs/cli/plugins/).

## Uninstall

If you registered OpenBuddy in `cli.json`, remove that entry and restart OpenCode. For the project-local installation, remove `.opencode/plugins/openbuddy`. No global OpenCode files are created by the preview or this source project.

## Prototype scope

Included now: three frog silhouette prototypes with idle, thinking, and victory frames; real `session.next.step.started`, `session.next.step.ended`, and `session.idle` events; a sidebar footer contribution; explicit cleanup of timers and event subscriptions; and a standalone preview. Tool-specific poses, permission, error, sleep, and random personality animations are intentionally left for later iterations. See [Agents.md](/home/admin/projects/opencode-buddy/Agents.md) for the project scope and review checkpoints.
