"use client";

import { PageHero } from "@/components/dashboard/ui/PageHero";
import { SettingsNavigation } from "./SettingsNavigation";
import { CompanionPicker } from "@/components/mascot/CompanionPicker";
import { usePetEnabled } from "@/lib/petPreference";
import { configureFeedback, giveFeedback } from "@/lib/feedback";
import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  CalendarDays,
  Clock3,
  Contrast,
  Mail,
  Monitor,
  Moon,
  Sparkles,
  Sun,
  Waves,
} from "lucide-react";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/dashboard/ui/forms";
import { useUserPreferences } from "@/context/UserPreferencesContext";
import { useAuth } from "@/context/AuthContext";
import { normalizeRoles } from "@/utils/roles";
import { SeasonalThemeSettingsSection } from "@/components/dashboard/settings/SeasonalThemeSettingsSection";
import { CelebrationPrivacySection } from "@/components/dashboard/settings/CelebrationPrivacySection";
import { GoogleAccountSection } from "@/components/dashboard/settings/GoogleAccountSection";
import { useGoogleAccount } from "@/hooks/integrations/useGoogleAccount";
import { GoogleChatSettingsSection } from "@/components/dashboard/settings/GoogleChatSettingsSection";
import { TimelogTaskSettings } from "@/components/dashboard/settings/TimelogTaskSettings";
import { PulseScoreSettingsSection } from "@/components/dashboard/settings/PulseScoreSettingsSection";
import { PULSE_ENABLED } from "@/constants/pulseFeature";
import {
  COMMON_TIMEZONES,
  type DateFormatPreference,
  type ThemePreference,
  type WeekStartPreference,
} from "@/types/user-preferences";
import {
  detectBrowserTimezone,
  formatLocalTimeInZone,
  formatTimezoneLabel,
} from "@/utils/userPreferences";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

const THEME_CARDS: Array<{
  value: ThemePreference;
  title: string;
  description: string;
  icon: typeof Sun;
}> = [
  {
    value: "light",
    title: "Light",
    description: "Bright surfaces for daytime focus",
    icon: Sun,
  },
  {
    value: "dark",
    title: "Dark",
    description: "Low glare for long sessions",
    icon: Moon,
  },
  {
    value: "system",
    title: "System",
    description: "Match your device preference",
    icon: Monitor,
  },
];

const DATE_FORMAT_OPTIONS: Array<{ value: DateFormatPreference; label: string }> = [
  { value: "DMY", label: "DD/MM/YYYY" },
  { value: "MDY", label: "MM/DD/YYYY" },
  { value: "YMD", label: "YYYY-MM-DD" },
];

const WEEK_START_OPTIONS: Array<{ value: WeekStartPreference; label: string }> = [
  { value: "monday", label: "Monday" },
  { value: "sunday", label: "Sunday" },
];

function PreferenceToggle({
  title,
  description,
  checked,
  onChange,
  icon: Icon,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  icon: typeof Bell;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-wt-border bg-wt-surface-2/50 px-4 py-3.5 transition-colors hover:border-[color-mix(in_srgb,var(--wt-brand)_28%,var(--wt-border))] dark:bg-black/20">
      <span className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-wt-surface-1 text-wt-text-muted dark:bg-wt-surface-3">
          <Icon className="size-4" />
        </span>
        <span>
          <span className="block text-sm font-medium text-wt-text">{title}</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-wt-text-muted">{description}</span>
        </span>
      </span>
      <Checkbox
        className="shrink-0"
        checked={checked}
        onCheckedChange={(next) => onChange(next === true)}
      />
    </label>
  );
}

export function SettingsPageClient() {
  const { preferences, updatePreferences, isSaving, isLoading } = useUserPreferences();
  const { user } = useAuth();
  const [petEnabled, setPetEnabled] = usePetEnabled();
  const [timezone, setTimezone] = useState(preferences.timezone);
  const [theme, setTheme] = useState(preferences.theme);
  const [density, setDensity] = useState(preferences.density);
  const [reduceMotion, setReduceMotion] = useState(preferences.reduce_motion);
  const [soundEffects, setSoundEffects] = useState(preferences.sound_effects);
  const [hapticFeedback, setHapticFeedback] = useState(preferences.haptic_feedback);
  const [festiveLook, setFestiveLook] = useState(preferences.festive_look);
  const [emailNotifications, setEmailNotifications] = useState(preferences.email_notifications);
  const [desktopNotifications, setDesktopNotifications] = useState(preferences.desktop_notifications);
  const [weekStartsOn, setWeekStartsOn] = useState(preferences.week_starts_on);
  const [dateFormat, setDateFormat] = useState(preferences.date_format);
  const [clock, setClock] = useState(() => formatLocalTimeInZone(preferences.timezone));

  useEffect(() => {
    setTimezone(preferences.timezone);
    setTheme(preferences.theme);
    setDensity(preferences.density);
    setReduceMotion(preferences.reduce_motion);
    setSoundEffects(preferences.sound_effects);
    setHapticFeedback(preferences.haptic_feedback);
    setFestiveLook(preferences.festive_look);
    setEmailNotifications(preferences.email_notifications);
    setDesktopNotifications(preferences.desktop_notifications);
    setWeekStartsOn(preferences.week_starts_on);
    setDateFormat(preferences.date_format);
  }, [preferences]);

  useEffect(() => {
    const tick = () => setClock(formatLocalTimeInZone(timezone));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [timezone]);

  const timezoneOptions = useMemo(() => {
    const browserTz = detectBrowserTimezone();
    const values = new Map(COMMON_TIMEZONES.map((z) => [z.value, z.label]));
    if (!values.has(browserTz)) {
      values.set(browserTz, `${browserTz} (detected)`);
    }
    if (!values.has(timezone)) {
      values.set(timezone, formatTimezoneLabel(timezone));
    }
    return Array.from(values.entries())
      .sort((a, b) => a[1].localeCompare(b[1]))
      .map(([value, label]) => ({ value, label }));
  }, [timezone]);

  const dirty =
    timezone !== preferences.timezone ||
    theme !== preferences.theme ||
    density !== preferences.density ||
    reduceMotion !== preferences.reduce_motion ||
    soundEffects !== preferences.sound_effects ||
    hapticFeedback !== preferences.haptic_feedback ||
    festiveLook !== preferences.festive_look ||
    emailNotifications !== preferences.email_notifications ||
    desktopNotifications !== preferences.desktop_notifications ||
    weekStartsOn !== preferences.week_starts_on ||
    dateFormat !== preferences.date_format;

  const handleSave = async () => {
    await updatePreferences({
      timezone,
      theme,
      density,
      reduce_motion: reduceMotion,
      sound_effects: soundEffects,
      haptic_feedback: hapticFeedback,
      festive_look: festiveLook,
      email_notifications: emailNotifications,
      desktop_notifications: desktopNotifications,
      week_starts_on: weekStartsOn,
      date_format: dateFormat,
    });
  };

  const handleReset = () => {
    setTimezone(preferences.timezone);
    setTheme(preferences.theme);
    setDensity(preferences.density);
    setReduceMotion(preferences.reduce_motion);
    setSoundEffects(preferences.sound_effects);
    setHapticFeedback(preferences.haptic_feedback);
    setFestiveLook(preferences.festive_look);
    setEmailNotifications(preferences.email_notifications);
    setDesktopNotifications(preferences.desktop_notifications);
    setWeekStartsOn(preferences.week_starts_on);
    setDateFormat(preferences.date_format);
  };

  const canManageTimelogTasks = normalizeRoles(user?.roles ?? []).includes("ROLE_ADMIN");

  const googleAccount = useGoogleAccount().data;
  const canManagePulseScoring = useMemo(() => {
    const roles = normalizeRoles(user?.roles ?? []);
    return roles.includes("ROLE_HR") || roles.includes("ROLE_ADMIN");
  }, [user?.roles]);

  const handleUseDetectedTimezone = () => {
    setTimezone(detectBrowserTimezone());
  };

  return (
    <DashboardPageShell className="wt-detail-page">
      <OnboardingGate>
        <div className="mx-auto w-full max-w-6xl space-y-7 wt-soft-in">
          <PageHero eyebrow="Make it yours" title="Settings" description="A workspace that feels right for you. Adjust the details, then save your preferences." action={<span className="flex items-center gap-2 rounded-lg border border-wt-border bg-wt-surface-1 px-3 py-2 text-xs text-wt-text-muted"><Clock3 className="size-3.5"/>{clock}</span>}/>
          <div className="wt-settings-workspace"><SettingsNavigation admin={canManagePulseScoring} timelogAdmin={canManageTimelogTasks} googleAccount={Boolean(googleAccount?.available)} /><div className="min-w-0 space-y-6">


          <section id="settings-appearance" className="rounded-3xl border border-wt-border bg-wt-surface-1 p-5 shadow-sm dark:bg-wt-surface-2 dark:shadow-none sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles className="size-4 text-[var(--wt-brand)]" />
              <h2 className="text-sm font-semibold text-wt-text">Appearance</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {THEME_CARDS.map((card) => {
                const Icon = card.icon;
                const selected = theme === card.value;
                return (
                  <button
                    key={card.value}
                    type="button"
                    disabled={isLoading}
                    onClick={() => setTheme(card.value)}
                    className={cn(
                      "group rounded-2xl border p-4 text-left transition-all duration-[var(--wt-duration)] ease-[var(--wt-ease)]",
                      selected
                        ? "border-[color-mix(in_srgb,var(--wt-brand)_45%,var(--wt-border))] bg-[color-mix(in_srgb,var(--wt-brand)_8%,var(--wt-surface-1))] shadow-sm ring-1 ring-[color-mix(in_srgb,var(--wt-brand)_20%,transparent)]"
                        : "border-wt-border bg-wt-surface-2/60 hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--wt-brand)_28%,var(--wt-border))] hover:shadow-md dark:bg-black/20"
                    )}
                  >
                    <span
                      className={cn(
                        "mb-3 flex size-9 items-center justify-center rounded-xl transition-colors",
                        selected
                          ? "bg-[var(--wt-brand)] text-[var(--wt-brand-text)]"
                          : "bg-wt-surface-1 text-wt-text-muted group-hover:text-[var(--wt-brand)] dark:bg-wt-surface-3"
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="block text-sm font-semibold text-wt-text">{card.title}</span>
                    <span className="mt-1 block text-xs text-wt-text-muted">{card.description}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-wt-border bg-wt-surface-2/50 p-4 dark:bg-black/20">
                <div className="mb-3 flex items-center gap-2 text-sm font-medium text-wt-text">
                  <Contrast className="size-4 text-wt-text-muted" />
                  Density
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { value: "comfortable", label: "Comfortable" },
                      { value: "compact", label: "Compact" },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setDensity(option.value)}
                      className={cn(
                        "rounded-xl border px-3 py-2.5 text-sm font-medium transition-all",
                        density === option.value
                          ? "border-[var(--wt-brand)] bg-wt-surface-1 text-wt-text shadow-sm"
                          : "border-wt-border bg-transparent text-wt-text-muted hover:text-wt-text"
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid items-start gap-3 rounded-2xl border border-wt-border bg-wt-surface-2/50 p-4 dark:bg-black/20 sm:grid-cols-2">
                <div className="flex items-center gap-2 text-sm font-medium text-wt-text sm:col-span-2">
                  <Waves className="size-4 text-wt-text-muted" />
                  Motion
                </div>
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-wt-border bg-wt-surface-1 px-3 py-3 dark:bg-wt-surface-3">
                  <span>
                    <span className="block text-sm font-medium text-wt-text">Reduce motion</span>
                    <span className="block text-xs text-wt-text-muted">
                      Soften page and menu animations
                    </span>
                  </span>
                  <Checkbox
                    className="shrink-0"
                    checked={reduceMotion}
                    onCheckedChange={(next) => setReduceMotion(next === true)}
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-wt-border bg-wt-surface-1 px-3 py-3 dark:bg-wt-surface-3">
                  <span>
                    <span className="block text-sm font-medium text-wt-text">Festive look</span>
                    <span className="block text-xs text-wt-text-muted">
                      Show the seasonal touches (Diwali, Holi, Christmas, cricket season) when your company turns them on
                    </span>
                  </span>
                  <Checkbox
                    className="shrink-0"
                    checked={festiveLook}
                    onCheckedChange={(next) => setFestiveLook(next === true)}
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-wt-border bg-wt-surface-1 px-3 py-3 dark:bg-wt-surface-3">
                  <span>
                    <span className="block text-sm font-medium text-wt-text">Your desk companion</span>
                    <span className="block text-xs text-wt-text-muted">
                      A little companion that wanders the screen. Drag it, poke it, pet it — right-click for options. Applies to this browser.
                    </span>
                  </span>
                  <Checkbox
                    className="shrink-0"
                    checked={petEnabled}
                    onCheckedChange={(next) => setPetEnabled(next === true)}
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-wt-border bg-wt-surface-1 px-3 py-3 dark:bg-wt-surface-3">
                  <span>
                    <span className="block text-sm font-medium text-wt-text">Sound on approvals</span>
                    <span className="block text-xs text-wt-text-muted">A short, soft tone when you approve, reject or undo a request</span>
                  </span>
                  <Checkbox
                    className="shrink-0"
                    checked={soundEffects}
                    onCheckedChange={(next) => {
                      setSoundEffects(next === true);
                      if (next === true) {
                        // Let them hear it right away, even before they save.
                        configureFeedback({ sound: true, haptic: false });
                        giveFeedback("approve");
                        configureFeedback({ sound: preferences.sound_effects, haptic: preferences.haptic_feedback });
                      }
                    }}
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-wt-border bg-wt-surface-1 px-3 py-3 dark:bg-wt-surface-3">
                  <span>
                    <span className="block text-sm font-medium text-wt-text">Vibration on approvals</span>
                    <span className="block text-xs text-wt-text-muted">A light buzz on phones and tablets that support it</span>
                  </span>
                  <Checkbox
                    className="shrink-0"
                    checked={hapticFeedback}
                    onCheckedChange={(next) => setHapticFeedback(next === true)}
                  />
                </label>
              </div>
            </div>
          </section>

          <CompanionPicker />

          <section id="settings-notifications" className="rounded-3xl border border-wt-border bg-wt-surface-1 p-5 shadow-sm dark:bg-wt-surface-2 dark:shadow-none sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <Bell className="size-4 text-[var(--wt-brand)]" />
              <h2 className="text-sm font-semibold text-wt-text">Notifications</h2>
            </div>
            <div className="space-y-3">
              <PreferenceToggle
                icon={Mail}
                title="Email notifications"
                description="Leave, birthdays, and important HR updates to your work inbox"
                checked={emailNotifications}
                onChange={setEmailNotifications}
              />
              <PreferenceToggle
                icon={Bell}
                title="In-app alerts"
                description="Show notification badges and toasts while you work in WebTrak"
                checked={desktopNotifications}
                onChange={setDesktopNotifications}
              />
            </div>
          </section>

          <section id="settings-calendar" className="rounded-3xl border border-wt-border bg-wt-surface-1 p-5 shadow-sm dark:bg-wt-surface-2 dark:shadow-none sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <CalendarDays className="size-4 text-[var(--wt-brand)]" />
              <h2 className="text-sm font-semibold text-wt-text">Calendar & dates</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-sm font-medium text-wt-text">Week starts on</p>
                <div className="grid grid-cols-2 gap-2">
                  {WEEK_START_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setWeekStartsOn(option.value)}
                      className={cn(
                        "rounded-xl border px-3 py-2.5 text-sm font-medium transition-all",
                        weekStartsOn === option.value
                          ? "border-[var(--wt-brand)] bg-wt-surface-2 text-wt-text shadow-sm"
                          : "border-wt-border bg-transparent text-wt-text-muted hover:text-wt-text"
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-wt-text">Date format</p>
                <div className="grid gap-2">
                  {DATE_FORMAT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setDateFormat(option.value)}
                      className={cn(
                        "rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-all",
                        dateFormat === option.value
                          ? "border-[var(--wt-brand)] bg-wt-surface-2 text-wt-text shadow-sm"
                          : "border-wt-border bg-transparent text-wt-text-muted hover:text-wt-text"
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section id="settings-timezone" className="rounded-3xl border border-wt-border bg-wt-surface-1 p-5 shadow-sm dark:bg-wt-surface-2 dark:shadow-none sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock3 className="size-4 text-[var(--wt-brand)]" />
                <h2 className="text-sm font-semibold text-wt-text">Timezone</h2>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 text-xs"
                onClick={handleUseDetectedTimezone}
              >
                Use detected ({detectBrowserTimezone()})
              </Button>
            </div>
            <SelectField
              label="Display timezone"
              value={timezone}
              onChange={setTimezone}
              options={timezoneOptions}
              placeholder="Select timezone"
            />
            <p className="mt-2 text-xs text-wt-text-muted">
              Used for local time previews in your account menu. Saved to your profile.
            </p>
          </section>

          <GoogleChatSettingsSection />
          <GoogleAccountSection />
          <CelebrationPrivacySection />
          {canManageTimelogTasks ? <div id="settings-timelog-tasks"><TimelogTaskSettings /></div> : null}
          {canManagePulseScoring ? <div id="settings-seasonal"><SeasonalThemeSettingsSection /></div> : null}
          {PULSE_ENABLED && canManagePulseScoring ? <div id="settings-scoring"><PulseScoreSettingsSection /></div> : null}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-wt-border bg-wt-surface-1 p-4">
            <p role="status" className="text-xs text-wt-text-muted">{dirty ? "You have unsaved preferences." : "Your preferences are up to date."}</p>
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" disabled={!dirty || isSaving} onClick={handleReset}>
                Reset
              </Button>
              <Button type="button" disabled={!dirty || isSaving || isLoading} onClick={() => void handleSave()}>
                {isSaving ? "Saving…" : "Save preferences"}
              </Button>
            </div>
          </div>
          </div></div>
        </div>
      </OnboardingGate>
    </DashboardPageShell>
  );
}
