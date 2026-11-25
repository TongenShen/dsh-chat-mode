# dsh-chat-mode

给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 用的 **Chat 模式** Agent 预设：只加载 `AGENTS.md`，只保留联网搜索，其余工具全部屏蔽。新建会话时选 **Chat**，就是像 ChatGPT 的 Chat 模式那样纯粹聊天。

## 特点

- **纯聊天预设**，不是全局插件；只影响选择 Chat 的会话
- 载入全局和项目目录里的 `AGENTS.md`
- 只暴露 `web_search` / `web_fetch` 两个联网搜索工具
- 屏蔽 shell、文件读写、子代理、todo、插件管理等所有其他工具，以及 Host 注册在全局作用域里的工具（例如 `team_task_*`）
- 全局工具名单是运行时读取的，Harness 以后新增或运行期新装的全局工具（含 MCP server 带来的工具）同样会被屏蔽
- 保留自动上下文压缩，长对话不会爆上下文，也支持 `/compact`

## 安装

需要 DeepSeek Harness 0.2.3-alpha.2 或更高版本。

### 方式一：从 GitHub 安装（推荐）

在 Harness 里执行（或通过插件管理界面安装）：

```text
https://github.com/TongenShen/dsh-chat-mode
```

### 方式二：本地目录

在标签页「插件」里点 **Add plugin**，填本仓库的绝对路径：

```text
<本仓库的绝对路径>
```

安装完成后重启 DSH，新建会话时在预设选择里选 **Chat**。

## 配置

`cordis.patch.yml` 声明了预设本身，主要内容：

| 行 | 作用 |
| --- | --- |
| `persona` | 聊天人设，明确要求需要时调用联网搜索 |
| `agent-instructions` | 载入 `AGENTS.md`（用户全局 + 项目级） |
| `tool-web` | 注册 `web_search` / `web_fetch` |
| `chat-no-tools` | 在预设 scope 里执行 `ctx.tools.restrict({ deny })`，屏蔽 Host 的全局工具 |
| `compaction` | 自动上下文压缩 + `/compact` 命令 |

预设 `id` 是 `chat`，显示名 `Chat`，`order: 0`（排在预设列表最前）。想改显示名或排序，直接改 `cordis.patch.yml` 里的 `name` / `order`。

### `chat-no-tools` 是怎么屏蔽工具的

`index.js` 在预设 scope 里建立 tool restriction，作用于选择该预设的每个 Agent：

1. 用 `ctx.tools.definitions()`（不传 scope 即全局视图）读出当前全部全局工具名；
2. 用 `ctx.tools.restrict({ deny: names })` 把这些名字全部屏蔽——预设自己在同一 scope 注册的 `web_search` / `web_fetch` 不受影响；
3. 监听 `tools/change`，全局工具集变化时重新同步，所以运行期新注册的全局工具也会被屏蔽。

`deny` 只能写当时真实存在的全局工具名：写一个不存在的名字会让 `restrict()` 抛 `unknown global tool`，整个预设加载失败。这正是旧版写死 `working_directory` 时在 0.2.3 上装不上的原因，所以这里改成动态读取。

## 注意事项

- 联网搜索需要 `DEEPSEEK_API_KEY`（或使用 DeepSeek 账号登录的模型），否则工具调用会返回缺 key 的错误。
- Chat 模式只对**新建会话**生效；已经开始的会话保持原来的预设。
- 预设声明加载失败时会留在预设列表里并附带诊断信息，此时无法用它新建会话；先修复插件再安装。

## 卸载

在终端或者 CMD 执行：

```text
dsh plugin --profile web remove dsh-chat-mode
```

然后重启 DSH。

## License

MIT
