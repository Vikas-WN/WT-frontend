export type KeyShareStatus = "waiting" | "opened" | "cancelled" | "locked" | "expired";

/** How long the one-time link can be used. */
export type KeyShareLinkHours = 1 | 24 | 72;

export interface ShareKeyDraft {
  recipient_name: string;
  recipient_email: string;
  message: string | null;
  link_hours: KeyShareLinkHours;
}

export interface ShareKeyRequest extends ShareKeyDraft {
  acknowledged: true;
}

export interface KeyShare {
  id: number;
  recipient_name: string;
  recipient_email: string;
  status: KeyShareStatus;
  /** dd/mm/yyyy HH:MM:SS */
  created_at: string;
  expires_at: string;
  opened_at: string | null;
  opened_ip: string | null;
  shared_by: string | null;
}

export interface KeyShareCreated extends KeyShare {
  /** Returned once: the sender passes it on themselves. */
  access_code: string;
  sent_to_test_inbox: boolean;
}

export interface ShareEmailPreview {
  subject: string;
  html: string;
}

/** What the recipient sees before collecting the key. */
export interface KeySharePreview {
  app_name: string;
  shared_by: string;
  recipient_name: string;
  link_expires_at: string;
  key_expires_at: string | null;
}

export interface CollectedKey {
  app_name: string;
  full_key: string;
  key_expires_at: string | null;
  allowed_ips: string[];
  rate_limit_per_minute: number;
}
