import { SETTINGS_SECTIONS } from "@/constants/settingsNavigation";

interface SettingsNavigationProps {
  admin: boolean;
  timelogAdmin: boolean;
  /** The Google section is hidden until an administrator has set it up; its shortcut goes with it. */
  googleAccount: boolean;
}

export function SettingsNavigation({ admin, timelogAdmin, googleAccount }: SettingsNavigationProps) {
  const isShown = (section: (typeof SETTINGS_SECTIONS)[number]) => {
    switch (section.id) {
      case "timelog-tasks":
        return timelogAdmin;
      case "google":
        return googleAccount;
      default:
        return !("admin" in section) || admin;
    }
  };

  return (
    <nav className="wt-settings-navigation" aria-label="Settings sections">
      <p className="mb-3 hidden px-3 text-[10px] font-medium uppercase tracking-wider text-wt-text-faint xl:block">On this page</p>
      {SETTINGS_SECTIONS.filter(isShown).map((section) => (
        <a key={section.id} href={`#settings-${section.id}`} className="rounded-lg px-3 py-2.5 text-xs font-medium text-wt-text-muted transition-colors hover:bg-wt-surface-3 hover:text-wt-text">
          {section.label}
        </a>
      ))}
    </nav>
  );
}
