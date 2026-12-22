/** Wording for the Access tab of an app key (Admin > Apps). Limits mirror the backend's app/domain/api_key_rules.py. */
export const APP_RATE_LIMIT_MIN = 1;
export const APP_RATE_LIMIT_MAX = 6000;

export const APP_ACCESS_COPY = {
  fullAccessBadge: "Full API access",
  fullAccessLabel: "Full API access (not recommended)",
  fullAccessWarning:
    "This key can call every WebTrak endpoint its roles allow, not only the integration API. If it leaked, someone could read and change HR data.",
  fullAccessOff:
    "This key now only works on the integration API. Turn full access back on only if the application stopped working and cannot be changed yet.",
  fullAccessHint: "Turn this off once the application only calls /api/v1/integrations. Other calls will then be refused.",
  fullAccessNeverUsed: "No call outside the integration API has been recorded, so it is probably safe to turn off.",
  fullAccessLastUsed: (date: string) => `Last call outside the integration API: ${date}.`,
  integrationOnly: "This key only works on the integration API (/api/v1/integrations).",
  ipsLabel: "Allowed IP addresses",
  ipsHint: "One address or range per line, for example 203.0.113.7 or 203.0.113.0/24. Leave empty to allow any address.",
  lastUsedIp: (ip: string) => `Last used from ${ip}.`,
  lastDenied: (ip: string, date: string) => `Refused a call from ${ip} on ${date}. If you don't recognise it, rotate the key.`,
  rateLabel: "Requests per minute",
  rateHint: `Between ${APP_RATE_LIMIT_MIN} and ${APP_RATE_LIMIT_MAX}. Calls above the limit are told to retry.`,
  reset: "Reset",
  save: "Save access",
  saving: "Saving…",
  saved: "Access updated",
  saveFailed: "Failed to update access",
  createHint: "New keys only work on the integration API. After creating the key, set its allowed IP addresses on the Access tab.",
} as const;
