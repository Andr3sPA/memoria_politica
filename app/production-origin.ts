export function getProductionOrigin() {
  const hostname = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (!hostname || !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(hostname)) {
    return undefined;
  }

  return URL.canParse(`https://${hostname}`) ? new URL(`https://${hostname}`).origin : undefined;
}

export function canonicalMetadata(path: string) {
  const origin = getProductionOrigin();
  return origin ? { alternates: { canonical: new URL(path, origin).href } } : {};
}
