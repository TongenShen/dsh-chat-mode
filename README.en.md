# dsh-chat-mode

A **Chat mode** agent preset for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness): it loads only `AGENTS.md`, keeps only web search, and hides every other tool. Pick **Chat** in a new session and you get plain conversation, like ChatGPT's Chat mode.

## Features

- A pure-chat preset, not a global plugin — only sessions that select Chat are affected
- Loads user-global and project-level `AGENTS.md`
- Exposes only `web_search` and `web_fetch`
- Hides shell, file access, subagents, todo, plugin manager, and every other tool, including the tools the Host registers globally (such as `team_task_*`)
- Reads the global tool list at runtime, so global tools added by a later Harness release or by a plugin or MCP server installed while running are hidden too
- Keeps automatic context compaction and the `/compact` command

## Install

Requires DeepSeek Harness 0.2.3-alpha.2 or newer.

```text
https://github.com/TongenShen/dsh-chat-mode
```

Or install the repository directory: open **Plugins** > **Add plugin** and enter its absolute path.

```text
<absolute path to this repository>
```

Restart DSH afterwards, then select **Chat** when creating a new session.

## Configuration

`cordis.patch.yml` declares the preset: a chat persona, `agent-instructions`, `tool-web`, the `chat-no-tools` restriction row, and compaction. The preset id is `chat`, display name `Chat`, `order: 0`.

### How `chat-no-tools` hides tools

`index.js` installs one tool restriction in the preset scope, which every Agent selecting the preset inherits:

1. `ctx.tools.restrict({ allow: [] })` makes the allowed set of inherited tools empty, so every global tool registered by the Host is invisible.
2. A restriction only masks inherited tools, so the `web_search` and `web_fetch` registrations this preset makes in the same scope stay visible.
3. No name enumeration and no `tools/change` listener is needed: a global tool registered later is filtered by the same rule automatically.

This relies on the `allow` (keep-only) form instead of an enumerated `deny` list. A `deny` list needs to read the current global tool names first, and that enumeration API can be renamed (on 0.2.3, `tools.definitions()` is already `tools.getAll()`), which throws while the preset is mounting and makes the whole preset uninstallable. The earlier hardcoded `working_directory` failed the same way; `allow: []` avoids that class of failure.

## Notes

- Web search needs `DEEPSEEK_API_KEY` (or a model signed in through a DeepSeek account).
- The preset only applies to new sessions.
- A preset declaration that fails to activate stays on the roster with its diagnostic and cannot compose a session; fix the plugin and reinstall.

## Uninstall

```text
dsh plugin --profile web remove dsh-chat-mode
```

## License

MIT
