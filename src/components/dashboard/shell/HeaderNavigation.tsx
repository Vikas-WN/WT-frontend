"use client";

import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { AppNavButtons } from "@/components/dashboard/AppNavButtons";
import { HeaderBreadcrumb } from "@/components/dashboard/shell/HeaderBreadcrumb";
import { HEADER_ICON_BUTTON_CLASS } from "@/components/dashboard/ui/sidebarLayout";
import { WebTrakBrand } from "@/components/shared/WebTrakBrand";
import { Tooltip } from "@/components/ui/tooltip";
import { SHELL_COPY } from "@/constants/shell";
import { useSidebarCollapsed } from "@/lib/sidebarPreference";
import { cn } from "@/lib/utils";

interface HeaderNavigationProps {
  section: string | null;
  page: string;
  home: boolean;
  mobileOpen: boolean;
  onOpen: () => void;
}

/** The same spot controls the desktop rail and the mobile drawer. */
export function HeaderNavigation({ section, page, home, mobileOpen, onOpen }: HeaderNavigationProps) {
  const [collapsed, setCollapsed] = useSidebarCollapsed();
  const label = collapsed ? SHELL_COPY.expand : SHELL_COPY.collapse;
  const PanelIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const toggleRail = () => setCollapsed(!collapsed);

  return (
    <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
      <button
        id="open-navigation"
        type="button"
        className={cn(HEADER_ICON_BUTTON_CLASS, "lg:hidden")}
        aria-label={SHELL_COPY.openNavigation}
        aria-expanded={mobileOpen}
        aria-controls="workspace-navigation"
        onClick={onOpen}
      >
        <Menu className="size-5" strokeWidth={1.75} aria-hidden />
      </button>
      <Tooltip label={label} side="bottom">
        <button
          type="button"
          className={cn(HEADER_ICON_BUTTON_CLASS, "max-lg:hidden aria-expanded:bg-transparent aria-expanded:hover:bg-wt-surface-3")}
          aria-label={label}
          aria-expanded={!collapsed}
          aria-controls="workspace-navigation"
          onClick={toggleRail}
        >
          <PanelIcon className="size-[18px]" strokeWidth={1.75} aria-hidden />
        </button>
      </Tooltip>
      <AppNavButtons />
      <div className="@container min-w-0 flex-1">
        {home && <WebTrakBrand asLink={false} className="lg:hidden @max-[7rem]:[&>span]:hidden" />}
        <div className={cn(home && "max-lg:sr-only")}>
          <HeaderBreadcrumb section={section} page={page} />
        </div>
      </div>
    </div>
  );
}
