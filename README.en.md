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

`index.js` installs a tool restriction in the preset scope, which every Agent selecting the preset inherits:

1. Read the current global tool names through `ctx.tools.definitions()` (no scope argument means the global view).
2. Deny all of them with `ctx.tools.restrict({ deny: names })`. The `web_search` and `web_fetch` registrations this preset makes in the same scope stay visible.
3. Re-sync on `tools/change`, so the restriction never misses a global tool registered later.

A name in `deny` must be an existing global tool: naming an unknown one makes `restrict()` throw `unknown global tool` and fails the whole preset. That is why the earlier hardcoded `working_directory` broke installation on 0.2.3, and why the list is read at runtime now.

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
