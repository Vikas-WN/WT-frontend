import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { MOBILE_DRAWER_COPY } from "@/components/dashboard/referral/mobile-drawer/mobile-drawer.constants";
import type { MobileDrawerProps } from "@/components/dashboard/referral/mobile-drawer/mobile-drawer.types";

/** The referral form beside the openings. */
export function MobileDrawer({ open, onClose, children }: MobileDrawerProps) {
  return <SidePanel open={open} onClose={onClose} title={MOBILE_DRAWER_COPY.referCandidate}>{children}</SidePanel>;
}
