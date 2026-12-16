export type NotificationKind =
  | "booking"
  | "payment"
  | "review"
  | "promotion"
  | "supplier"
  | "tour"
  | "customer"
  | "staff"
  | "availability"
  | "content";

export interface AppNotification {
  /** Stable, so read state survives reloads, e.g. "booking-created:BK-1011". */
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  /** ISO timestamp of the event. */
  at: string;
  /** Where "view" goes. */
  href: string;
}

export interface FeedItem extends AppNotification {
  read: boolean;
}

export type Channel = "inApp" | "email";

export type NotificationPrefs = Record<NotificationKind, Record<Channel, boolean>>;

export interface EmailTemplate {
  id: string;
  name: string;
  /** When the system would send it. */
  event: string;
  subject: string;
  body: string;
  /** True when the text differs from the built-in default. */
  customized: boolean;
}