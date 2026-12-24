// dsh-familiars — 宿主（DSH Web GUI）契约的最小类型描述。
// 宿主没有公开类型包，这里只声明本插件实际用到的形状；运行时对象可能带有更多字段。

/** React 命名空间（由宿主模块加载器 require('react') 提供）。 */
export type ReactNS = typeof import('react')

export interface SlotSpec {
  id?: string
  key?: string
  order?: number
  label?: () => string
  name?: string
  [key: string]: unknown
}

/** slots 服务：槽位注入与注册。 */
export interface SlotsService {
  inject(slot: string, register: () => unknown): () => void
  register(spec: SlotSpec, component: unknown): unknown
  [key: string]: unknown
}

/** 插件宿主上下文：服务访问 + LLM 副调用 + 工作区/会话操作。
 *  各服务按实际用到的成员声明，未用到的以索引签名兜底。 */
export interface HostCtx {
  get(name: 'slots'): SlotsService | null | undefined
  get(name: string): any
  /** 宿主 LLM 副调用（增强提示词 / 改写 / 宠物聊天）。 */
  llm?: {
    prepareCall(options: Record<string, unknown>): any
    [key: string]: any
  }
  [key: string]: any
}

/** 设置页/部件里常用的 React 组件 props 宽松别名。 */
export type AnyProps = Record<string, any>

/** 宿主 DOM 内部结构（fiber、私有属性）无公开类型，统一走该别名并局部注释。 */
export type HostAny = any
