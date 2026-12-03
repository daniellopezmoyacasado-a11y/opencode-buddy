# OpenBuddy

<p align="center">
  <img src="assets/openbuddy-victory.gif" alt="OpenBuddy frog doing a little victory dance" width="840" />
</p>

OpenBuddy is a small, original pixel-style terminal companion for OpenCode. It uses one symmetric tree frog in the session sidebar and animates the frog in response to session and tool activity. A compact dashboard adds local CPU/RAM, active executions, and persistent frog progression.

## Compatibility

The installed OpenCode version is **2.4.3**. OpenBuddy uses the current `@opencode/plugin/tui` API, a `sidebar.footer` slot, typed session events, and the cleanup function returned from `setup`. See the [official TUI plugin docs](https://opencode.ai/docs/build/plugins/cli/).

## Preview

Requires Bun, already present in the inspected environment:

```sh
bun run preview.ts
bun run preview.ts victory
bun run preview.ts --play
bun run preview.ts --play sleeping
bun run preview.ts --play reading
bun run preview.ts --agent plan
```

The default preview prints the tree frog in every state. Pass a mood name to preview one still frame, or `--play` to loop through every state. Add a mood after `--play` to loop that animation by itself, such as sleeping or idle. Pass `--agent <id>` (or set `OPENBUDDY_AGENT`) to preview that agent's deterministic project palette; the preview uses the current directory. The body and darker legs are colored from the directory and agent, while the cream eyes and pale accents stay fixed. Press Ctrl+C to exit. No OpenCode process is needed.

## Project color

By default, OpenBuddy derives a stable body color from the active project directory and agent. To lock a project's color, create `.opencode/openbuddy.json`:

```json
{
  "color": "default"
}
```

Use `"default"` for the original green frog, or set `"color"` to a hex color such as `"#b56ef0"` (3- or 6-digit hex is supported). The legs automatically use a darker shade; the cream eyes and pale accents remain unchanged. Restart OpenCode after changing this file.

## Project-local installation

Copy this project directory to `.opencode/plugins/openbuddy` in the project where you want the pet. OpenCode discovers plugins in that project directory, so this does not require changing your global OpenCode configuration. Keep the directory name `openbuddy`; the package exports its TUI entry point through `./tui`.

To register OpenBuddy as a CLI-only plugin, the current CLI docs support an entry in `cli.json`:

```json
{
  "plugins": [
    {
      "package": "/absolute/path/to/openbuddy"
    }
  ]
}
```

`cli.json` is a global CLI settings file; edit it only if you want OpenBuddy active across projects. The tree frog has a green body and cream eyes. This repository does not edit the installed OpenCode files or any global configuration. The current docs describe plugin loading in [CLI plugins](https://opencode.ai/docs/cli/plugins/).

## Uninstall

If you registered OpenBuddy in `cli.json`, remove that entry and restart OpenCode. For the project-local installation, remove `.opencode/plugins/openbuddy`. No global OpenCode files are created by the preview or this source project.

## Prototype scope

Included now: the tree frog with idle personality, sleeping, thinking, coding, reading, command-running, waiting, permission, error, and victory dance states. Idle expressions change every 500 ms. After a run, the frog waits briefly, returns to idle after 3 seconds, and falls asleep after 60 seconds. The TUI maps states to OpenCode session, shell, tool, and permission events; the standalone preview can show or loop through every state. Timers and event subscriptions are cleaned up when the plugin stops.

## Dashboard and frog progression

The sidebar dashboard samples CPU and RAM on the machine running the OpenCode TUI, counts currently active session executions, and shows the frog's level, XP, daily completed tasks, bug fixes, and token hunger. Metrics refresh every two seconds. OpenCode token usage is counted from completed and failed model steps, including input, output, reasoning, and cache tokens.

Use the slash commands when work is complete:

- `/buddy-done` logs one task and awards 25 XP.
- `/buddy-bugfix` logs a completed task and a fixed bug, awarding 75 XP total (25 task XP plus a 50 XP bug-fix bonus).

OpenBuddy does not guess whether a task or bug fix is complete from tool activity. Progress is stored using the OpenCode TUI plugin's durable storage. Daily counters roll over at local midnight. The token hunger target starts near 5,000 tokens, rises by about 250 tokens per day, varies by a stable random-looking 90–110% each day, and caps at 30,000. It is a progress meter, with no penalty for missing the target and no reward for exceeding it. Levels are Novice, Intermediate, Advanced, Expert, Master, and Legendary. See [Agents.md](/home/admin/projects/opencode-buddy/Agents.md) for the project scope and review checkpoints.
