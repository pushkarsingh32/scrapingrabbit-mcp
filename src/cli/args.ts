import type { Endpoint } from "../endpoints.generated.js";

/** A mistake in how the command was typed. The CLI prints the message and exits 2. */
export class UsageError extends Error {}

/** Flags the CLI itself owns. No endpoint parameter uses these names, so they can share one `--name` namespace. */
const BOOLEAN_FLAGS = new Set(["pretty", "verbose", "help", "json", "version"]);
const VALUE_FLAGS = new Set(["api-key", "output", "fields"]);

export interface ParsedArgs {
  positionals: string[];
  /** CLI flags: booleans are true, value flags hold their string. */
  options: Record<string, string | true>;
  /** Every other `--name value`, to be checked against the endpoint's parameters. */
  params: Record<string, string>;
}

/** Splits argv into positionals, CLI flags and endpoint parameters. Accepts `--name value` and `--name=value`. */
export function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = { positionals: [], options: {}, params: {} };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h") {
      parsed.options.help = true;
      continue;
    }
    if (!arg.startsWith("--") || arg === "--") {
      parsed.positionals.push(arg);
      continue;
    }
    const eq = arg.indexOf("=");
    const name = arg.slice(2, eq === -1 ? undefined : eq);
    if (!name) throw new UsageError(`Bad flag: ${arg}`);
    if (BOOLEAN_FLAGS.has(name)) {
      if (eq !== -1) throw new UsageError(`--${name} takes no value`);
      parsed.options[name] = true;
      continue;
    }
    let value: string;
    if (eq !== -1) value = arg.slice(eq + 1);
    else {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) throw new UsageError(`--${name} needs a value`);
      value = next;
      i++;
    }
    if (VALUE_FLAGS.has(name)) parsed.options[name] = value;
    else parsed.params[name] = value;
  }
  return parsed;
}

/**
 * The endpoint's arguments from `--param value` flags plus, for convenience, one positional value for its single
 * required parameter (`scrapingrabbit seo/domain-age example.com`). Checks names, required parameters and the same
 * length and pattern limits the MCP tools enforce, so a bad call never reaches the API.
 */
export function endpointArgs(endpoint: Endpoint, params: Record<string, string>, extra: string[]): Record<string, string> {
  const known = new Set(endpoint.params.map((param) => param.name));
  for (const name of Object.keys(params)) {
    if (!known.has(name)) {
      const allowed = endpoint.params.map((param) => `--${param.name}`).join(", ") || "none";
      throw new UsageError(`Unknown parameter --${name} for ${endpoint.name}. Allowed: ${allowed}`);
    }
  }
  const args = { ...params };
  if (extra.length > 0) {
    const required = endpoint.params.filter((param) => param.required);
    if (extra.length > 1 || required.length !== 1 || args[required[0].name] !== undefined) {
      throw new UsageError(`Unexpected argument: ${extra.join(" ")}. Pass parameters as --name value.`);
    }
    args[required[0].name] = extra[0];
  }
  for (const param of endpoint.params) {
    const value = args[param.name];
    if (value === undefined || value === "") {
      if (param.required) throw new UsageError(`${endpoint.name} needs --${param.name} (${param.description})`);
      continue;
    }
    if (param.maxLength && value.length > param.maxLength) throw new UsageError(`--${param.name} is longer than ${param.maxLength} characters`);
    if (param.pattern && !new RegExp(param.pattern).test(value)) throw new UsageError(`--${param.name} does not match the expected format`);
  }
  return args;
}
