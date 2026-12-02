export function getDatabaseUrl(environment = process.env) {
  const value = environment.DATABASE_URL;
  return typeof value === "string" && value.trim() ? value.trim() : null;
}
