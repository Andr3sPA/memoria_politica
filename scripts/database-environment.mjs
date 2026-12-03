import nextEnv from "@next/env";
import { getDatabaseUrl } from "../app/db/database-url.mjs";

export function loadDatabaseUrl(projectDirectory = process.cwd()) {
  const { loadEnvConfig } = nextEnv;
  const { combinedEnv } = loadEnvConfig(projectDirectory);
  return getDatabaseUrl(combinedEnv);
}
