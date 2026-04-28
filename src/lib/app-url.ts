export function getAppUrl(request?: Request) {
  const configuredUrl = process.env.APP_URL?.trim();
  if (configuredUrl) {
    return configuredUrl.replace(/\/$/, "");
  }

  const host = request?.headers.get("x-forwarded-host") ?? request?.headers.get("host");
  if (host) {
    const protocol = request?.headers.get("x-forwarded-proto") ?? "http";
    return `${protocol}://${host}`;
  }

  return "http://localhost:3000";
}
