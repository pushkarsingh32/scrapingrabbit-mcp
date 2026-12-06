import { readFileSync } from "node:fs";

/** The package version, read from package.json so the MCP server and the CLI report the same one. */
export const version = (JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string }).version;
