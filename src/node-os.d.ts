declare module "node:os" {
  export interface CpuInfo {
    times: { user: number; nice: number; sys: number; idle: number; irq: number }
  }

  export function cpus(): CpuInfo[]
  export function freemem(): number
  export function totalmem(): number
}
