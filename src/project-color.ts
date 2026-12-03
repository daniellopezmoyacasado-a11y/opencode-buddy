import { readFileSync } from "node:fs"
import { join, resolve } from "node:path"

const cache = new Map<string, string | undefined>()

export function projectColorPreference(directory: string): string | undefined {
  const project = resolve(directory)
  if (cache.has(project)) return cache.get(project)

  let preference: string | undefined
  try {
    const value: unknown = JSON.parse(readFileSync(join(project, ".opencode", "openbuddy.json"), "utf8"))
    if (value && typeof value === "object" && "color" in value && typeof value.color === "string") {
      preference = value.color
    }
  } catch {
    preference = undefined
  }
  cache.set(project, preference)
  return preference
}
