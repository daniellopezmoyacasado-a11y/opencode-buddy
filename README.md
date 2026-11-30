# OpenBuddy

OpenBuddy is a small, original pixel-style terminal companion for OpenCode. This first prototype renders a capybara, dolphin, or shark in the session sidebar footer and reacts to thinking and completed assistant steps.

## Compatibility

The installed OpenCode version used for this prototype is **1.19.0**. Its bundled `@opencode-ai/plugin` 1.19.0 exposes the TUI plugin module API (`TuiPluginModule`, `api.slots.register`, `api.event.on`, and `api.lifecycle.onDispose`). The [current docs](https://opencode.ai/docs/build/plugins/cli/) use a newer API shape (`@opencode/plugin/tui` and `Plugin.define`); this prototype deliberately uses the installed 1.19.0 API. The current docs' `sidebar.footer` concept maps to the installed `sidebar_footer` slot.

## Preview

Requires Bun, already present in the inspected environment:

```sh
bun run preview.ts
bun run preview.ts capybara victory
bun run preview.ts --play dolphin
```

The default preview prints all three animal designs and all three prototype moods. Pass `--play` for a looping terminal animation (Ctrl+C exits). No OpenCode process is needed.

## Project-local installation

Copy this project directory to `.opencode/plugins/openbuddy` in the project where you want the pet. OpenCode discovers plugins in that project directory, so this does not require changing your global OpenCode configuration. Keep the directory name `openbuddy`; the package exports its TUI entry point through `./tui`.

To set the animal when registering OpenBuddy as a CLI-only plugin, the current CLI docs support an options object in `cli.json`:

```json
{
  "plugins": [
    {
      "package": "/absolute/path/to/openbuddy",
      "options": { "animal": "dolphin" }
    }
  ]
}
```

`cli.json` is a global CLI settings file; edit it only if you want OpenBuddy active across projects. The default character is capybara. This repository does not edit the installed OpenCode files or any global configuration. The current docs describe plugin loading and CLI options in [CLI plugins](https://opencode.ai/docs/cli/plugins/).

## Uninstall

If you registered OpenBuddy in `cli.json`, remove that entry and restart OpenCode. For the project-local installation, remove `.opencode/plugins/openbuddy`. No global OpenCode files are created by the preview or this source project.

## Prototype scope

Included now: idle, thinking, and victory frames; real `session.next.step.started`, `session.next.step.ended`, and `session.idle` events; a sidebar footer contribution; explicit cleanup of timers and event subscriptions; and a standalone preview. Tool-specific poses, permission, error, sleep, and random personality animations are intentionally left for the next iteration after this API compatibility pass.
