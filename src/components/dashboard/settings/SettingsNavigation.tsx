import { SETTINGS_COPY } from "@/constants/settings";
import { SETTINGS_SECTIONS, type SettingsSectionId } from "@/constants/settingsNavigation";

interface SettingsNavigationProps {
  /** Sections this person doesn't have: another role, or not set up by an administrator. */
  hidden: ReadonlySet<SettingsSectionId>;
}

export function SettingsNavigation({ hidden }: SettingsNavigationProps) {
  return (
    <nav className="wt-settings-navigation" aria-label={SETTINGS_COPY.navigation}>
      {SETTINGS_SECTIONS.filter((section) => !hidden.has(section.id)).map((section) => (
        <a key={section.id} href={`#settings-${section.id}`} className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm text-wt-text-muted transition-colors hover:bg-wt-surface-3 hover:text-wt-text">
          {section.label}
        </a>
      ))}
    </nav>
  );
}
