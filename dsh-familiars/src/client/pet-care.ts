/** 宠物互动养成：好感度计数在宿主端（/dsh-familiars/care/*，带服务端冷却），
 *  客户端只负责把「总开关」同步给宿主（PUT 只合并 settings，碰不到计数）。
 *  默认开；关掉后桌宠退回旧行为（单击挥手、双击跳跃、深夜才睡觉）。 */
export const PET_CARE_KEY = 'dsh-familiars:pet-care'
export const PET_CHAT_KEY = 'dsh-familiars:pet-chat'
export const PET_DRINK_KEY = 'dsh-familiars:pet-drink'
export const PET_CARE_API = '/dsh-familiars/care/state'
export function petCareEnabled(): boolean {
  try { return localStorage.getItem(PET_CARE_KEY) !== '0' } catch { return true }
}
/** 迷你聊天：养成系唯一会烧 token 的功能，默认关（服务端双保险，没推过去也是关）。 */
export function petChatEnabled(): boolean {
  try { return localStorage.getItem(PET_CHAT_KEY) === '1' } catch { return false }
}
/** 喝水提醒：默认开；宠物窗每 45 分钟提醒一次（深夜不打扰）。 */
export function petDrinkEnabled(): boolean {
  try { return localStorage.getItem(PET_DRINK_KEY) !== '0' } catch { return true }
}
export function pushPetCareSettings(): void {
  fetch(PET_CARE_API, {
    method: 'PUT',
    headers: { 'x-dsh-workbuddy': 'dsh', 'content-type': 'application/json' },
    body: JSON.stringify({ settings: { enabled: petCareEnabled(), chat: petChatEnabled(), drink: petDrinkEnabled() } }),
    cache: 'no-store',
  }).catch(() => { /* 宿主未重启时只留本地开关，重启后 apply 会再推一次 */ })
}
export function writePetCareEnabled(on: boolean): void {
  try { localStorage.setItem(PET_CARE_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
  pushPetCareSettings()
}
export function writePetChatEnabled(on: boolean): void {
  try { localStorage.setItem(PET_CHAT_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
  pushPetCareSettings()
}
export function writePetDrinkEnabled(on: boolean): void {
  try { localStorage.setItem(PET_DRINK_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
  pushPetCareSettings()
}
/** apply 时把开关推给宿主：宠物窗进程只认宿主侧状态，客户端 localStorage 它读不到。 */
export function installPetCareSync(): void {
  pushPetCareSettings()
}
