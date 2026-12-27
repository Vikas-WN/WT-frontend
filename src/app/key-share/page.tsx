import type { Metadata } from "next";

import { KeyShareClient } from "@/components/key-share/KeyShareClient";
import { COLLECT_COPY } from "@/constants/keyShare";

export const metadata: Metadata = {
  title: COLLECT_COPY.pageTitle,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function KeySharePage() {
  return <KeyShareClient />;
}
