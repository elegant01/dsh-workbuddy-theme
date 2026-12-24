declare module 'electron' {
  // Electron 宿主未安装类型包，配置对象及动态回调参数按 any 声明。
  type HostAny = any

  export interface Rectangle {
    x: number
    y: number
    width: number
    height: number
  }

  export interface Display {
    workArea: Rectangle
  }

  export interface IpcMainEvent {
    returnValue: unknown
  }

  export interface IpcRendererEvent {}

  export interface WebContents {
    send(channel: string, ...args: HostAny[]): void
    reload(): void
  }

  export class BrowserWindow {
    constructor(options: HostAny)
    webContents: WebContents
    isDestroyed(): boolean
    isVisible(): boolean
    setShape(rectangles: Rectangle[]): void
    setAlwaysOnTop(flag: boolean, level?: string): void
    loadURL(url: string): void
    on(event: string, listener: (...args: HostAny[]) => void): void
    once(event: string, listener: (...args: HostAny[]) => void): void
    getBounds(): Rectangle
    setBounds(bounds: Rectangle): void
    setPosition(x: number, y: number): void
    showInactive(): void
    hide(): void
    close(): void
    reload(): void
  }

  export const app: {
    whenReady(): Promise<void>
    on(event: string, listener: (...args: HostAny[]) => void): void
    quit(): void
    commandLine: {
      appendSwitch(name: string, value?: string): void
    }
  }

  export const ipcMain: {
    on(channel: string, listener: (event: IpcMainEvent, ...args: HostAny[]) => void): void
  }

  export const screen: {
    getAllDisplays(): Display[]
    getPrimaryDisplay(): Display
    getDisplayMatching(rect: Rectangle): Display
  }

  export const Menu: {
    buildFromTemplate(template: HostAny[]): {
      popup(options: HostAny): void
    }
  }

  export const session: {
    defaultSession: {
      fetch(input: string, init?: HostAny): Promise<Response>
    }
  }

  export const contextBridge: {
    exposeInMainWorld(name: string, api: unknown): void
  }

  export const ipcRenderer: {
    sendSync(channel: string, ...args: HostAny[]): unknown
    send(channel: string, ...args: HostAny[]): void
    on(channel: string, listener: (event: IpcRendererEvent, ...args: HostAny[]) => void): void
  }
}
