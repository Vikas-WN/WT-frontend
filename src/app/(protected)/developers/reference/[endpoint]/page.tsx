import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EndpointPage } from "@/components/developers/pages/EndpointPage";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { DEVELOPER_ENDPOINTS } from "@/constants/developerPortal/endpoints";
import { findEndpoint } from "@/utils/developerPortal/endpoints";

type Props = { params: Promise<{ endpoint: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return DEVELOPER_ENDPOINTS.map(({ id }) => ({ endpoint: id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const endpoint = findEndpoint((await params).endpoint);
  return endpoint ? { title: PORTAL_COPY.metaTitle(endpoint.title), description: `${endpoint.method} ${endpoint.path}` } : {};
}

export default async function DevelopersEndpointPage({ params }: Props) {
  const endpoint = findEndpoint((await params).endpoint);
  if (!endpoint) notFound();
  return <EndpointPage endpoint={endpoint} />;
}
