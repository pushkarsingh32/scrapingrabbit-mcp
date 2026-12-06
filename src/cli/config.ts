import { chmodSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

/** ~/.config/scrapingrabbit/config.json, or the same under $XDG_CONFIG_HOME when that is set. */
export function configPath(env: NodeJS.ProcessEnv): string {
  return join(env.XDG_CONFIG_HOME || join(homedir(), ".config"), "scrapingrabbit", "config.json");
}

/** The saved key, or undefined when there is no readable config file. */
export function readSavedKey(env: NodeJS.ProcessEnv): string | undefined {
  try {
    const config = JSON.parse(readFileSync(configPath(env), "utf8")) as { apiKey?: unknown };
    return typeof config.apiKey === "string" && config.apiKey ? config.apiKey : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Saves the key readable by this user only: folder 0700, file 0600. Writes a temp file created with 0600 and renames
 * it over the old one, so the key is never on disk with looser permissions, even when an older file had them.
 */
export function saveKey(env: NodeJS.ProcessEnv, apiKey: string): string {
  const file = configPath(env);
  const dir = dirname(file);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  chmodSync(dir, 0o700);
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, `${JSON.stringify({ apiKey }, null, 2)}\n`, { mode: 0o600 });
  chmodSync(temp, 0o600);
  renameSync(temp, file);
  return file;
}
