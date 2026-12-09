/**
 * Chat 模式：屏蔽 Host 注册在全局作用域的工具，只保留本预设挂载的联网搜索。
 *
 * 预设插件运行在预设自己的 scope 里：这里添加的 restriction 会沿 scope 链
 * 作用到选择该预设的每个 Agent，而预设自己在同一 scope 里注册的工具
 * （web_search / web_fetch）不受继承工具过滤影响，因此仍然可用。
 *
 * 用 `allow: []` 而不是逐个列 `deny` 名单：语义是「允许的继承工具集合为空」，
 * 与 Host 当前或将来注册了哪些全局工具无关，不需要枚举工具名，也就不会因为
 * 枚举 API 变化（`tools.definitions()` 在 0.2.3 已改为 `tools.getAll()`）
 * 或写错名字导致 `tools.restrict()` 抛错、整个预设加载失败。
 */
export const name = 'chat-no-tools'

export const inject = ['tools']

export function apply(ctx) {
  ctx.effect(
    () => ctx.tools.restrict({ allow: [] }),
    'chat-preset.restrict-all-tools',
  )
}
