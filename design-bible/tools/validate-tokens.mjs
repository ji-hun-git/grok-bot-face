#!/usr/bin/env node
/**
 * Validates tokens/tokens.json against the official DTCG 2025.10 JSON Schema.
 *   npm i --no-save ajv        # once, anywhere NODE_PATH can see it (or run from a scratch dir)
 *   node design-bible/tools/validate-tokens.mjs
 * Needs network access (downloads https://www.designtokens.org/schemas/2025.10/format.json).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const { default: Ajv } = await import("ajv");
const here = path.dirname(fileURLToPath(import.meta.url));
const tokens = JSON.parse(fs.readFileSync(path.join(here, "..", "tokens", "tokens.json"), "utf8"));
const schema = await (await fetch("https://www.designtokens.org/schemas/2025.10/format.json")).json();
const ajv = new Ajv({ strict: false, allErrors: true });
ajv.addFormat("uri-reference", true);
ajv.addFormat("json-pointer-uri-fragment", true);
const ok = ajv.validate(schema, tokens);
console.log(ok ? "tokens.json is valid DTCG 2025.10" : ajv.errors);
process.exit(ok ? 0 : 1);
