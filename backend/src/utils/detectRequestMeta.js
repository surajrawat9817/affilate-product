import UAParser from "ua-parser-js";

const resolveCountry = (req) =>
  req.get("cf-ipcountry") ||
  req.get("x-appengine-country") ||
  req.get("x-vercel-ip-country") ||
  req.get("x-country-code") ||
  null;

const resolveIpAddress = (req) => {
  const forwarded = req.get("x-forwarded-for");

  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  return req.ip || req.socket?.remoteAddress || "0.0.0.0";
};

export const detectRequestMeta = (req) => {
  const userAgent = req.get("user-agent") || "Unknown";
  const parser = new UAParser(userAgent);
  const deviceType = parser.getDevice().type;

  return {
    ipAddress: resolveIpAddress(req),
    userAgent,
    referrer: req.get("referer") || req.get("referrer") || "Direct",
    country: resolveCountry(req),
    deviceType:
      deviceType === "mobile" || deviceType === "tablet" ? "mobile" : "desktop",
  };
};

