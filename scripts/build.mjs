#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { watch } from "node:fs";
import path from "node:path";
import postcss from "postcss";
import { parse as parseUsercssMeta } from "usercss-meta";
import config from "../postcss.config.mjs";

const SRC = "src/copia-dark.user.css";
const DIST = "dist/copia-dark.user.css";

async function validateMetadata(source) {
  const { metadata, errors } = parseUsercssMeta(source);
  if (errors.length > 0) {
    console.error("UserCSS metadata errors:");
    for (const e of errors) {
      console.error(`  ${e.code ?? "error"}: ${e.message ?? JSON.stringify(e)}`);
    }
    throw new Error("UserCSS metadata validation failed");
  }
  const required = ["name", "namespace", "version", "description", "author", "license"];
  const missing = required.filter((k) => !metadata[k]);
  if (missing.length > 0) {
    throw new Error(`UserCSS metadata missing required keys: ${missing.join(", ")}`);
  }
  return metadata;
}

async function build() {
  const source = await readFile(SRC, "utf8");
  const meta = await validateMetadata(source);
  const result = await postcss(config.plugins).process(source, {
    from: SRC,
    to: DIST,
    map: false,
  });
  await mkdir(path.dirname(DIST), { recursive: true });
  await writeFile(DIST, result.css);
  console.log(`built ${DIST} (${result.css.length} bytes, ${meta.name} v${meta.version})`);
}

const watching = process.argv.includes("--watch");

await build();

if (watching) {
  console.log("watching src/ for changes…");
  watch("src", { recursive: true }, async (_event, filename) => {
    if (!filename || !filename.endsWith(".css")) return;
    console.log(`change: ${filename}`);
    try {
      await build();
    } catch (err) {
      console.error(err.message);
    }
  });
}
