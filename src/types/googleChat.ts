export interface GoogleChatStatus {
  /** An administrator has set the app up. */
  enabled: boolean;
  /** WebTrak can write first (requests to approve, decisions), not only answer. */
  can_send: boolean;
  /** This person has opened the app in Google Chat. */
  connected: boolean;
}
