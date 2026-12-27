import type { CodeSamples, EndpointExample, EndpointAccess, EndpointMethod } from "@/types/developerPortal";

interface SampleSource {
  method: EndpointMethod;
  access: EndpointAccess;
  example: EndpointExample;
}

const pathWithQuery = ({ path, query }: EndpointExample) => (query ? `${path}?${new URLSearchParams(query)}` : path);
const bodyText = (body: EndpointExample["body"]) => JSON.stringify(body, null, 2);
/** Moves every line but the first to the right, for a value inside indented code. */
const indent = (text: string, spaces: number) => text.replaceAll("\n", `\n${" ".repeat(spaces)}`);

function curlSample({ access, example }: SampleSource): string {
  const lines = [`curl --fail-with-body "$WEBTRAK_BASE_URL${pathWithQuery(example)}"`];
  if (access !== "none") lines.push(`--header "Authorization: Bearer $WEBTRAK_API_KEY"`);
  if (!example.body) return lines.join(" \\\n  ");
  lines.push(
    `--header "Content-Type: application/json"`,
    `--header "Idempotency-Key: $REQUEST_ID"`,
    `--data '${bodyText(example.body).replaceAll("'", `'\\''`)}'`
  );
  return `# Keep this id, and send the same one when you retry.\nREQUEST_ID="$(uuidgen)"\n\n${lines.join(" \\\n  ")}`;
}

function pythonSample({ method, access, example }: SampleSource): string {
  const headers = access === "none" ? [] : [`"Authorization": f"Bearer {os.environ['WEBTRAK_API_KEY']}",`];
  const options: string[] = [];
  if (example.body) {
    headers.push(`"Content-Type": "application/json",`, `"Idempotency-Key": request_id,`);
    options.push(`    method="${method}",`, `    data=json.dumps(body).encode(),`);
  }
  if (headers.length) options.push(`    headers={\n        ${headers.join("\n        ")}\n    },`);
  return [
    `import json\nimport os\nimport urllib.request${example.body ? "\nimport uuid" : ""}\n`,
    // The values are only text and numbers, so the JSON is a valid Python dictionary too.
    ...(example.body ? [`# Keep this id, and send the same one when you retry.\nrequest_id = str(uuid.uuid4())\nbody = ${bodyText(example.body)}\n`] : []),
    `request = urllib.request.Request(\n    os.environ["WEBTRAK_BASE_URL"] + "${pathWithQuery(example)}",`,
    ...options,
    `)\nwith urllib.request.urlopen(request, timeout=30) as response:\n    print(json.load(response))`,
  ].join("\n");
}

function javascriptSample({ method, access, example }: SampleSource): string {
  const headers = access === "none" ? [] : ["Authorization: `Bearer ${process.env.WEBTRAK_API_KEY}`,"];
  if (example.body) headers.push(`"Content-Type": "application/json",`, `"Idempotency-Key": requestId,`);
  const options = [
    ...(example.body ? [`method: "${method}",`] : []),
    ...(headers.length ? [`headers: {\n    ${headers.join("\n    ")}\n  },`] : []),
    ...(example.body ? [`body: JSON.stringify(${indent(bodyText(example.body), 2)}),`] : []),
    "signal: AbortSignal.timeout(30_000),",
  ];
  return [
    `// Node.js 20 or newer, saved as an .mjs file, on a server${example.body ? "\n// Keep this id, and send the same one when you retry.\nconst requestId = crypto.randomUUID();\n" : ""}`,
    `const response = await fetch(\`\${process.env.WEBTRAK_BASE_URL}${pathWithQuery(example)}\`, {\n  ${options.join("\n  ")}\n});`,
    "if (!response.ok) throw new Error(`WebTrak answered ${response.status}`);",
    "console.log(await response.json());",
  ].join("\n");
}

/** The same request in every language. The address and the key always come from environment variables. */
export function buildCodeSamples(source: SampleSource): CodeSamples {
  return { curl: curlSample(source), python: pythonSample(source), javascript: javascriptSample(source) };
}
