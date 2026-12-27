import { buildCodeSamples } from "@/utils/developerPortal/codeSamples";

/** The request shown on the home page and in "Get started". */
export const FIRST_REQUEST_SAMPLES = buildCodeSamples({
  method: "GET",
  access: "read",
  example: { path: "/api/v1/integrations/projects", query: { page: "1", size: "10" } },
});
