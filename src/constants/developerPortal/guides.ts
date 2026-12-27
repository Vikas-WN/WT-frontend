import type { EndpointParam, PortalError, PortalTopic } from "@/types/developerPortal";

export const ENVIRONMENT_VARIABLES = { baseUrl: "WEBTRAK_BASE_URL", apiKey: "WEBTRAK_API_KEY" } as const;

/** Only addresses that people already use. The repository is public: don't add internal ones. */
export const ENVIRONMENTS = [
  { name: "Production", url: "https://webtrak.webknot-dev.in", note: "Real data. Use it when your application is ready." },
  { name: "UAT", url: "https://uat-webtrak.webknot-dev.in", note: "For testing. Its data and its keys are not the same as in production." },
  { name: "Your computer", url: "http://localhost:8080", note: "The API when you run the backend yourself." },
] as const;

export const GET_STARTED_COPY = {
  key: {
    id: "get-a-key",
    title: "1. Get a key",
    points: [
      "Ask a WebTrak **admin**. Only admins can create keys, in **Admin → Apps & keys**.",
      "Tell them the name of your application, what it does, and its outgoing IP address if that never changes.",
      "To read data, the key needs `ROLE_HR`. To create staffing requests it also needs `ROLE_INTEGRATION_STAFFING_WRITE`.",
      "You get an email with a link that opens once, and an access code by phone or in person. The key is shown one time, so have your secret manager open.",
    ],
  },
  environment: {
    id: "base-url",
    title: "2. Choose the environment",
    body: ["Every path starts with `/api/v1/integrations`, after the address of the environment. A key works only in the environment it was made for."],
    note: "These addresses go through the website, which drops the headers `Retry-After` and `Idempotent-Replayed`. If you need those, or if your key is limited to certain IP addresses, ask the WebTrak team for the address of the API itself.",
  },
  authentication: {
    id: "authentication",
    title: "3. Authenticate",
    body: [
      "Send the key in the `Authorization` header of every request, as `Bearer` followed by a space and the key. App keys begin with `wtak_`.",
      "Only the health check works without a key. A browser session or a user's own token is refused.",
    ],
    note: "Call WebTrak only from a server. In a web page or a mobile app, everyone who uses it could read the key.",
  },
  variables: {
    title: "Set the variables",
    text: "The examples read two environment variables. On a server, fill the key from your secret manager. To try it on your computer, type it in like this, so that it doesn't end up in your shell history:",
  },
  first: {
    id: "first-request",
    title: "4. Make your first request",
    body: ["This reads the first page of projects. If you get a `200` with `items`, your key works."],
  },
  next: "Next steps",
} as const;

/** `read -s` hides what is typed; the prompt goes to the terminal only. */
export const SET_VARIABLES_SAMPLE = `export ${ENVIRONMENT_VARIABLES.baseUrl}="${ENVIRONMENTS[0].url}"
printf "App key: " && read -rs ${ENVIRONMENT_VARIABLES.apiKey} && export ${ENVIRONMENT_VARIABLES.apiKey}`;

export const SYNC_TOPICS: readonly PortalTopic[] = [
  {
    id: "envelope",
    title: "The shape of an answer",
    body: ["Every endpoint except the health check answers with a `message` and the result in `data`. Lists have `items`, `total`, `page` and `size` inside `data`."],
  },
  {
    id: "paging",
    title: "Read every page",
    points: [
      "`page` starts at 1. `size` is 1 to 100, and 100 if you leave it out. Anything else is a 422.",
      "Ask for the next page until `page × size` is at least `total`. If you stop earlier, you miss records.",
      "This applies to projects, project employees, allocations, employees and availability.",
    ],
  },
  {
    id: "sync",
    title: "Keep a copy up to date",
    body: ["Projects, allocations and employees accept `updatedSince`. You then get only what changed at or after that moment, including projects that closed and allocations that ended."],
    ordered: true,
    points: [
      "Note the time your run starts, in UTC.",
      "Read every page with `updatedSince` set to the start time of your last successful run.",
      "Insert or update by id: `project_code`, the allocation's `id`, or `emp_id`. A record can come twice.",
      "Save the time from step 1 only after every page succeeded.",
    ],
  },
  {
    id: "polling",
    title: "How often to ask",
    points: [
      "Every 15 to 30 minutes with `updatedSince` is enough for most applications. Don't go below 5 minutes.",
      "Do a full download at most once a day.",
      "Send one request at a time, with `size=100`.",
    ],
  },
  {
    id: "idempotency",
    title: "Create without duplicates",
    body: [
      "Creating a staffing request is the only call that writes. Send an `Idempotency-Key` with it: any unique text of up to 128 characters, such as a UUID.",
      "Make a new one for each new request, and send the same one again when you retry. A retry then answers `200` with the original request instead of creating a second one. The same key with a different body is a `409`.",
    ],
  },
  {
    id: "request-ids",
    title: "Trace a request",
    body: ["Send `X-Request-ID` with 8 to 64 letters, digits, `_` or `-`, or let WebTrak make one. It comes back in the `x-request-id` header. Mention it when you report a problem."],
  },
];

export const ERRORS_COPY = {
  errors: {
    title: "Errors",
    body: "Every error from the API is JSON with a sentence in `detail`. Decide by the status code, not by the wording, because the wording can change.",
    examples: "See a real answer for each error",
    action: "What to do",
    retry: "Try again?",
  },
  limits: {
    id: "rate-limits",
    title: "Limits",
    points: [
      "Each key may make **120 requests a minute**, unless an admin set another number for it. Keys made before 22 December 2026 may have 600.",
      "The count starts again at every full minute, and is shared by everything that uses the key.",
      "Above the limit you get a `429`. Wait the number of seconds in `Retry-After`, or 60 seconds if that header is missing.",
      "For 500, 502, 503 and 504, wait 1, 2, 4 seconds and so on, up to 60, with a little randomness. Stop after about 5 tries and wait for your next run.",
      "A list gives at most 100 records a page. Availability and time logs cover at most 366 days at a time.",
    ],
  },
  dates: {
    id: "dates",
    title: "Dates",
    body: "What you send and what you get back are written differently, so parse the answers as day/month/year.",
    note: "Business dates follow Indian time (Asia/Kolkata). WebTrak's internal API uses dd/mm/yyyy both ways.",
  },
  support: {
    id: "support",
    title: "Still stuck?",
    body: "Contact the WebTrak team with the name of your application, the path, the time and the request id. Never send the key.",
  },
} as const;

export const DATE_FORMATS: readonly EndpointParam[] = [
  { name: "from, to, start_date, end_date", type: "YYYY-MM-DD", required: false, notes: "Dates that you send, for example `2026-12-01`." },
  { name: "updatedSince", type: "ISO 8601", required: false, notes: "`2026-12-01T00:00:00Z`. Without an offset it is read as UTC." },
  { name: "Dates in answers", type: "dd/mm/yyyy", required: false, notes: "Such as `start_date`, `end_date`, `doj` and `date`: `01/12/2026`." },
  { name: "updated_at, created_at", type: "ISO 8601", required: false, notes: "In answers, in UTC: `2026-12-01T10:00:00Z`." },
];

const FIX_FIRST = "No, fix it first";

export const PORTAL_ERRORS: readonly PortalError[] = [
  { status: "400", name: "Bad request", meaning: "The integration endpoints don't use it today.", action: "Treat it like a 422.", retry: FIX_FIRST },
  { status: "401", name: "Unauthorized", meaning: "The key is missing, mistyped, revoked or expired, or you sent a user's session instead of a key.", action: "Check the header and the environment. If both are right, ask an admin whether the key still works.", retry: FIX_FIRST },
  { status: "403", name: "Forbidden", meaning: "The key is valid but lacks a role or permission, is used outside `/api/v1/integrations`, or comes from an address that isn't on its list.", action: "Read `detail`, then ask an admin to change the key's roles or addresses. The key itself stays the same.", retry: FIX_FIRST },
  { status: "404", name: "Not found", meaning: "There is no such employee, project or staffing request.", action: "Check the id and the environment. UAT and production have different data.", retry: FIX_FIRST },
  { status: "409", name: "Conflict", meaning: "The `Idempotency-Key` was already used for a request with a different body.", action: "Use a new key for a new request.", retry: FIX_FIRST },
  { status: "422", name: "Invalid request", meaning: "A parameter or field is missing or wrong, or a rule refused it, such as more than 366 days.", action: "Correct what `detail` says. When a field is wrong, `fields` lists each one.", retry: FIX_FIRST },
  { status: "429", name: "Too many requests", meaning: "The key used up its requests for this minute. The call was not carried out.", action: "Wait for the seconds in `Retry-After`, or 60 seconds. If a normal run doesn't fit, ask an admin for a higher limit.", retry: "Yes, after waiting" },
  { status: "500", name: "Server error", meaning: "Something failed in WebTrak.", action: "Try again a few times, waiting longer each time. If it stays, report the `Ref` at the end of `detail`.", retry: "Yes, a few times" },
  { status: "502, 504", name: "No answer from the server", meaning: "Something between you and WebTrak gave up. The body may not be JSON.", action: "Try again, waiting longer each time.", retry: "Yes, a few times" },
  { status: "503", name: "Busy", meaning: "WebTrak is overloaded for a moment, or can't be reached.", action: "Wait for the seconds in `Retry-After`, or at least one second, then try again.", retry: "Yes, after waiting" },
];

export const SECURITY_COPY = {
  leakTitle: "A key leaked, or might have",
  leak: [
    "Tell a WebTrak admin at once, by phone or in person. Don't wait until you are sure.",
    "The admin rotates the key, or revokes it if nothing needs it any more. Either way the old key stops working immediately.",
    "Put the new key in your secret manager and restart your application.",
    "Remove the old key from where it leaked. In Git that includes the history, but a key that was pushed counts as leaked even after that.",
    "With the admin, look at the key's last use and address in Apps & keys. It could read employee data, so the security team may need to know.",
  ],
} as const;

export const SECURITY_TOPICS: readonly PortalTopic[] = [
  {
    id: "store",
    title: "Store it",
    points: [
      "Keep the key in a secret manager and read it into an environment variable when your application starts.",
      "Never put it in source code, a config file in Git, chat, email, a ticket or a screenshot, and never write it to a log.",
      "Use it only on a server and only over HTTPS.",
      "Use one key for each application and each environment, so that you can stop one without stopping the others.",
    ],
  },
  {
    id: "share",
    title: "Share it",
    points: [
      "Never paste a key into a message. An admin uses **Share key** in Apps & keys.",
      "The recipient gets a link that opens once and works for 1 hour, 24 hours or 3 days. The access code is given by phone or in person.",
      "A new key is made when the link is opened. If the application already had one, that one stops working at that moment.",
      "The sender is told when the key is collected. If you get that message unexpectedly, revoke the key.",
    ],
  },
  {
    id: "limit",
    title: "Limit it",
    points: [
      "Give it only the roles it needs. `ROLE_INTEGRATION_STAFFING_WRITE` is only for applications that create staffing requests. A key can never be an admin.",
      "If your server has a fixed address, ask the admin to allow only that one. Then call the API's own address, because through the website every call seems to come from the web server.",
      "Set an end date of 6 to 12 months and a reminder to rotate before it.",
      "Some older keys still have **Full API access**. Ask the admin to switch it off once your application calls only `/api/v1/integrations`.",
    ],
  },
  {
    id: "rotate",
    title: "Rotate it",
    points: [
      "Rotating makes a new key for the same application, with the same roles and limits.",
      "The old key stops **immediately**; there is no time when both work. Agree on a moment, and put the new key in place straight away.",
      "WebTrak stores only a fingerprint of the key. If you lose it, nobody can look it up: rotate it.",
    ],
  },
  {
    id: "revoke",
    title: "Revoke it",
    points: [
      "Revoke the key as soon as an application is retired. It stops at once and can't be switched on again.",
      "If you need access later, ask for a new key.",
    ],
  },
  {
    id: "personal-data",
    title: "Handle the data with care",
    points: [
      "The answers contain personal data of employees, such as phone numbers and dates of birth. Use it only for the purpose the key was made for.",
      "Store only the fields you need, encrypted, and delete them when you no longer need them.",
    ],
  },
];
