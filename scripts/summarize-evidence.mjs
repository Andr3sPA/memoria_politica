import { loadEnvConfig } from "@next/env";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { summarizeEvidence } from "./gemini-summary.mjs";

async function main() {
  loadEnvConfig(process.cwd());
  const inputIndex = process.argv.indexOf("--input");
  const inputPath = inputIndex >= 0 ? process.argv[inputIndex + 1] : undefined;
  if (!inputPath || process.argv.length !== inputIndex + 2) {
    throw new Error("Uso: npm run ai:summary -- --input <archivo.json>");
  }

  let evidence;
  try {
    evidence = JSON.parse(await readFile(inputPath, "utf8"));
  } catch {
    throw new Error("No se pudo leer la entrada JSON; revisa la ruta y el formato.");
  }

  const result = await summarizeEvidence({
    evidence,
    apiKey: process.env.GEMINI_API_KEY,
    billingMode: process.env.GEMINI_BILLING_MODE,
    cacheDir: path.join(process.cwd(), ".cache", "gemini-summaries"),
  });
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "No se pudo preparar el resumen.");
  process.exitCode = 1;
});
