import { ComingSoonPanel } from "@/components/dashboard/ComingSoonPanel";
import { Shield } from "lucide-react";

/**
 * Keeps BGV route/nav wired; page client remains importable for a one-line restore.
 * Visible to all personas via expanded nav roles.
 */
export default function DashboardBackgroundVerificationPage() {
  return (
    <ComingSoonPanel
      title="Background verification"
      description="Verification cases are not switched on. Records already in WebTrak are kept."
      icon={<Shield />}
    />
  );
}
