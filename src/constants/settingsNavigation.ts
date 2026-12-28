import { PULSE_ENABLED } from "@/constants/pulseFeature";

const ALL_SETTINGS_SECTIONS = [
  {id:"appearance",label:"Appearance"},
  {id:"feedback",label:"Motion and sound"},
  {id:"notifications",label:"Notifications"},
  {id:"calendar",label:"Date and time"},
  {id:"companions",label:"Desk companion"},
  {id:"chat",label:"Google Chat"},
  {id:"google",label:"My Google account"},
  {id:"celebrations",label:"Google Chat privacy"},
  {id:"timelog-tasks",label:"Time-log tasks",admin:true},
  {id:"seasonal",label:"Seasonal look",admin:true},
  {id:"scoring",label:"Pulse scoring",admin:true},
] as const;

/** The sections of Settings, in the order they appear on the page. "Pulse scoring" only exists while Pulse is enabled. */
export const SETTINGS_SECTIONS = ALL_SETTINGS_SECTIONS.filter((section) => PULSE_ENABLED || section.id !== "scoring");

export type SettingsSectionId = (typeof ALL_SETTINGS_SECTIONS)[number]["id"];
