/** The sections of Settings, in the order they appear on the page. */
export const SETTINGS_SECTIONS = [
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

export type SettingsSectionId = (typeof SETTINGS_SECTIONS)[number]["id"];
