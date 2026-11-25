/**
 * Chat 模式：屏蔽 Host 注册在全局作用域的工具，只保留本预设挂载的联网搜索。
 *
 * 预设插件运行在预设自己的 scope 里：这里添加的 restriction 会沿 scope 链
 * 作用到选择该预设的每个 Agent，而预设自己在同一 scope 里注册的工具
 * （web_search / web_fetch）不受全局工具过滤影响，因此仍然可用。
 *
 * restriction 的 deny 名单必须写当时真实存在的全局工具名，写不存在的名字会让
 * `tools.restrict()` 抛 "unknown global tool"，整个预设加载失败。所以这里不写死
 * 名单，而是每次用 `ctx.tools.definitions()`（不传 scope 即全局视图）读出当前
 * 全局工具，再据此建立 restriction；监听 `tools/change` 重新同步，这样运行期
 * 新注册的全局工具（例如新装的插件或 MCP server 带来的工具）也会被隐藏。
 */
export const name = 'chat-no-tools'

export const inject = ['tools']

/** 保留的工具名：PTC 模式的呈现传输名，不能出现在 restriction 里。 */
const RESERVED_TOOL_NAMES = new Set(['run_code'])

/**
 * 读取当前全局工具名。
 * @param {import('@deepseek-ai/cordis').Context} ctx - 预设 scope 的上下文。
 * @returns {string[]} 已排序的全局工具名，不含保留名。
 */
function globalToolNames(ctx) {
  return ctx.tools
    .definitions()
    .map(definition => definition.name)
    .filter(name => !RESERVED_TOOL_NAMES.has(name))
    .sort()
}

export function apply(ctx) {
  /** @type {(() => void) | undefined} 当前生效的 restriction 撤销函数。 */
  let disposeRestriction
  /** @type {string[]} 当前已屏蔽的全局工具名。 */
  let denied = []

  const sync = () => {
    const names = globalToolNames(ctx)
    if (names.length === denied.length && names.every((name, index) => name === denied[index])) return
    // 先记下新名单再改 restriction：撤销和新建都会同步触发 tools/change，
    // 重入的 sync() 看到名单未变即返回，不会递归。新 restriction 装好之后再撤销旧的，
    // 两个 restriction 在中间状态取交集，因此不会留出没有过滤的窗口。
    const previous = disposeRestriction
    denied = names
    disposeRestriction = names.length > 0 ? ctx.tools.restrict({ deny: names }) : undefined
    previous?.()
  }

  sync()
  ctx.on('tools/change', sync)
}
