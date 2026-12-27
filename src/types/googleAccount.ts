export interface GoogleAccountStatus {
  /** An administrator has set this up. */
  available: boolean;
  /** This person let WebTrak search their own Drive. */
  drive: boolean;
  /** This person let WebTrak search their own Google Chat. */
  chat: boolean;
  /** The names of the Google Chat spaces they are in. */
  spaces: boolean;
  /** Add WebTrak, and nobody else, to a space they choose. */
  add_app: boolean;
  /** Their own calendar. */
  calendar: boolean;
  /** Their own to-do list. */
  todos: boolean;
  /** Send a chat message in their name, after they confirm it. */
  write_chat: boolean;
  /** Send an email from their address, after they confirm it. */
  email: boolean;
  /** Everything WebTrak can ask for is allowed. */
  complete: boolean;
}

export interface GoogleAccountFinish {
  code: string;
  state: string;
}
