export type CelebrationPostKind = "BIRTHDAY" | "ANNIVERSARY" | "JOINER";
export type CelebrationPostStatus = "WILL_POST" | "WAITING" | "SKIPPED" | "OPTED_OUT" | "POSTED" | "OFF";

/** One person's birthday, anniversary or welcome; the date is what tells two of theirs apart. */
export interface CelebrationOccasion {
  kind: CelebrationPostKind;
  user_id: number;
  /** dd/mm/yyyy */
  on_date: string;
}

/** What one colleague says, shown under their own name. */
export interface CelebrationMessage {
  author_id: number;
  name: string;
  words: string;
  mine: boolean;
}

export interface CelebrationPost extends CelebrationOccasion {
  name: string;
  department: string | null;
  years: number | null;
  status: CelebrationPostStatus;
  messages: CelebrationMessage[];
  /** Managers who haven't written yet. */
  waiting_for: string[];
  can_write: boolean;
  can_skip: boolean;
}

export interface CelebrationChannel {
  kind: CelebrationPostKind;
  space: string | null;
  enabled: boolean;
}

export interface CelebrationSpace {
  space: string;
  name: string;
  /** People outside the company can join it, so it can't be chosen. */
  allows_outsiders: boolean;
  /** WebTrak is in it. Otherwise it has to be added there first. */
  joined: boolean;
  url: string | null;
}

export interface CelebrationChannels {
  /** WebTrak can write in Google Chat (the service account key is set). */
  can_send: boolean;
  channels: CelebrationChannel[];
  spaces: CelebrationSpace[];
  /** Whether the reader's own spaces are in the list too, or would be once they allow it. */
  own_spaces: "SHOWN" | "CONNECT" | "OFF";
  /** The reader let WebTrak add itself to a space they choose. */
  can_add: boolean;
}

export interface CelebrationChannelChange extends CelebrationChannel {
  /** They agreed that WebTrak is added to the space first. */
  add_webtrak?: boolean;
}

export type CelebrationPreview = { kind: CelebrationPostKind; to: "me" | "space" } & Partial<CelebrationOccasion>;
