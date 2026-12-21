import type { Metadata } from "next";
import { ApiDocsPage } from "@/components/api-docs/ApiDocsPage";

export const metadata: Metadata = {
  title: "Legacy API Reference — WebTrak",
  description: "Legacy WebTrak REST API documentation. Use the MkDocs documentation site instead.",
};

export default function ApiDocsRoutePage() {
  return <ApiDocsPage />;
}
