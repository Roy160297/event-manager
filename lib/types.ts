// An event type's key; the types themselves (and their labels) are the venue's own, see lib/eventTypes.ts.
export type EventType = string;
export type EventStatus = "planning" | "approved" | "canceled";
export type EventDisplayStatus = EventStatus | "completed";
export type TaskStatus = "open" | "done";
export type TaskPriority = "low" | "normal" | "high";
export type RsvpStatus = "pending" | "confirmed" | "declined";
export type LocationType = "table" | "food_stand";
// Where a table / stand is worked: the reception area or the hall.
export type LocationArea = "reception" | "hall";
export type WaiterRole = "waiter" | "runner";
// Event duties for staff who are not waiters - not part of the skills grid.
export type StaffDuty = "hostess" | "barista";
export type EventDuty = WaiterSkill | StaffDuty;
// The reception, the hall that follows it, or the whole event (see migration 102).
export type EventPhase = "event" | "reception" | "hall";
export type WaiterSkill =
  | "runner"
  | "clearing"
  | "piloting"
  | "station"
  | "table"
  | "hall_prep"
  | "door"
  | "family_waiter"
  | "joker";
export type PermissionResource =
  | "events"
  | "guests"
  | "tasks"
  | "closing_checklist"
  | "event_summary_report"
  | "timeline"
  | "staffing"
  | "waiters"
  | "admin"
  | "floor_manager_checklist"
  | "bar_checklist"
  | "barista_checklist"
  | "couple_meeting"
  | "event_management_dex"
  | "my_tasks"
  | "menu"
  | "calendar"
  | "business_event_checklist"
  | "push_reminder_rules"
  | "venue_settings";

export type MenuType = "buffet" | "plated";

export interface MenuSection {
  label: string;
  note: string | null;
  items: string[];
}

export interface EventRow {
  id: string;
  name: string;
  event_type: EventType;
  event_date: string;
  couple_meeting_date: string | null;
  status: EventStatus;
  notes: string | null;
  deleted_at: string | null;
  start_time: string | null;
  manager_id: string | null;
  floor_manager_id: string | null;
  sales_person_id: string | null;
  contact_email: string | null;
  contact_email_2: string | null;
  contact_phone: string | null;
  contact_phone_2: string | null;
  estimated_guests: string | null;
  kids_meal_count: string | null;
  glat_meal_count: string | null;
  vegetarian_meal_count: string | null;
  vegan_meal_count: string | null;
  gluten_free_meal_count: string | null;
  toddlers_under_2_count: string | null;
  bride_name: string | null;
  groom_name: string | null;
  end_time: string | null;
  sales_person_name: string | null;
  service_style: string | null;
  guests_adults: number | null;
  guests_children: number | null;
  guests_reserve: number | null;
  bride_parents_names: string | null;
  groom_parents_names: string | null;
  menu_notes: string | null;
  parking_notes: string | null;
  table_sketch_path: string | null;
  // Summary-report values by field key (see report_fields); the columns below are the old storage.
  report_values: Record<string, string>;
  production_company: string | null;
  exit_time: string | null;
  report_end_time: string | null;
  final_guest_count_counter: string | null;
  final_guest_count_iplan: string | null;
  reserve_opened_count: string | null;
  final_children_count: string | null;
  bar_manager_name: string | null;
  bartender_count: string | null;
  floor_manager_name: string | null;
  waiter_count: string | null;
  initial_tray_count: string | null;
  final_tray_count: string | null;
  cook_count: string | null;
  kitchen_dishwasher_count: string | null;
  dishwasher_count: string | null;
  security_guard_count: string | null;
  security_guard_hours: string | null;
  report_summary: string | null;
  report_general_notes: string | null;
  hall_cleaner_hours: string | null;
  restroom_cleaner_hours: string | null;
  kitchen_dishwasher_hours: string | null;
  dishwasher_hours: string | null;
  sketch_seated_chairs_count: string | null;
  created_at: string;
}

export interface EventMenuRow {
  event_id: string;
  menu_type: MenuType;
  title: string | null;
  subtitle: string | null;
  linens_note: string | null;
  sections: MenuSection[];
  footer_notes: string[];
  updated_at: string;
}

export interface EventSupplierRow {
  id: string;
  event_id: string;
  role: string | null;
  name: string;
  phone: string | null;
  sort_order: number;
  created_at: string;
}

export interface StaffRow {
  id: string;
  name: string;
  email: string | null;
  // Optional separate address for reminder emails; `email` is the sign-in one.
  notification_email: string | null;
  phone: string | null;
  user_id: string | null;
  role_id: string | null;
  created_at: string;
}

export interface RoleRow {
  id: string;
  name: string;
  can_be_event_manager: boolean;
  can_be_floor_manager: boolean;
  can_be_salesperson: boolean;
  created_at: string;
}

export interface RolePermissionRow {
  role_id: string;
  resource: PermissionResource;
  can_read: boolean;
  can_write: boolean;
}

export interface TaskRow {
  id: string;
  event_id: string;
  title: string;
  description: string | null;
  assignee_id: string | null;
  due_date: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  created_at: string;
}

export interface ChecklistPhotoRow {
  id: string;
  event_id: string;
  checklist_key: string;
  storage_path: string;
  slot: string | null;
  created_at: string;
}

export interface TimelineItemRow {
  id: string;
  event_id: string;
  sort_order: number;
  label: string;
  approx_time: string | null;
  notes: string | null;
}

export interface GuestRow {
  id: string;
  event_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  rsvp_status: RsvpStatus;
  party_size: number;
  dietary_notes: string | null;
  seating_table: string | null;
  imported_at: string;
}

export interface WaiterRow {
  id: string;
  name: string;
  phone: string | null;
  notes: string | null;
  created_at: string;
}

export interface EventWaiterRow {
  id: string;
  event_id: string;
  waiter_id: string;
  shift_role: string | null;
  arrival_time: string | null;
  end_time: string | null;
}

export interface WaiterSkillRow {
  id: string;
  waiter_id: string;
  skill: WaiterSkill;
}

export interface LocationRow {
  id: string;
  event_id: string;
  location_type: LocationType;
  label: string;
  capacity: number;
  area: LocationArea;
}

export interface WaiterAssignmentRow {
  id: string;
  event_id: string;
  waiter_id: string;
  // null for an event-level duty (door, runner, hall prep, ...): the duty is `role`.
  location_id: string | null;
  // Legacy rows may still carry the old "waiter" default; new assignments are
  // always a specific WaiterSkill now (see the 00000000000064 migration).
  role: WaiterRole | EventDuty;
  phase: EventPhase;
}

export interface ChecklistSignatureRow {
  event_id: string;
  checklist_key: string;
  signed_at: string;
  signed_by_name: string;
  signature_data: string;
  manager_signed_at: string | null;
  manager_signed_by_name: string | null;
  manager_signature_data: string | null;
}

export interface PushSubscriptionRow {
  id: string;
  staff_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  created_at: string;
}

export interface PushNotificationLogRow {
  id: string;
  staff_id: string;
  title: string;
  body: string;
  created_at: string;
}

export type PushReminderRecipientType = "event_manager" | "floor_manager" | "role" | "fixed_staff";

export interface PushReminderRuleRow {
  id: string;
  title: string;
  anchor_label: string;
  offset_minutes: number;
  notification_title: string;
  notification_body: string;
  active: boolean;
  recipient_type: PushReminderRecipientType;
  recipient_role_id: string | null;
  recipient_staff_id: string | null;
  to_event_manager: boolean;
  to_floor_manager: boolean;
  to_salesperson: boolean;
  recipient_role_ids: string[];
  recipient_staff_ids: string[];
  skip_fridays: boolean;
  created_at: string;
}

export type EmailReminderAnchor = "couple_meeting_date" | "event_date";
export type EmailReminderCondition = "none" | "additional_info_filled";

export interface EmailReminderRuleRow {
  id: string;
  rule_key: string;
  title: string;
  anchor: EmailReminderAnchor;
  offset_days: number;
  fallback_offset_days: number | null;
  match_mode: "exact" | "on_or_after";
  run_window: "morning" | "evening" | null;
  condition: EmailReminderCondition;
  to_event_manager: boolean;
  to_floor_manager: boolean;
  to_salesperson: boolean;
  recipient_role_ids: string[];
  recipient_staff_ids: string[];
  extra_emails: string | null;
  subject: string;
  body: string;
  active: boolean;
  created_at: string;
}

export type PrivateEventType =
  | "wedding"
  | "wedding_service"
  | "reverse_wedding"
  | "reverse_wedding_service"
  | "bar_mitzvah"
  | "bat_mitzvah"
  | "business_event"
  | "other";

export interface PrivateEventRow {
  id: string;
  name: string;
  event_type: PrivateEventType;
  event_date: string;
  couple_meeting_date: string | null;
  start_time: string | null;
  end_time: string | null;
  hall_name: string | null;
  estimated_guests: string | null;
  bride_parents_names: string | null;
  groom_parents_names: string | null;
  contact_email: string | null;
  contact_email_2: string | null;
  contact_phone: string | null;
  contact_phone_2: string | null;
  additional_info: string | null;
  table_sketch_path: string | null;
  sketch_seated_chairs_count: string | null;
  report_guests_iplan: string | null;
  report_children_count: string | null;
  report_exit_time: string | null;
  report_floor_manager: string | null;
  report_notes: string | null;
  deleted_at: string | null;
  created_at: string;
}

export interface PrivateEventTaskRow {
  id: string;
  event_id: string;
  title: string;
  description: string | null;
  assignee_name: string | null;
  due_date: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  created_at: string;
}

export interface PrivateEventTimelineItemRow {
  id: string;
  event_id: string;
  sort_order: number;
  label: string;
  approx_time: string | null;
  notes: string | null;
}

export interface PrivateEventGuestRow {
  id: string;
  event_id: string;
  name: string;
  party_size: number;
  seating_table: string | null;
  imported_at: string;
}

export interface PrivateEventLocationRow {
  id: string;
  event_id: string;
  location_type: LocationType;
  label: string;
  capacity: number;
}

export interface PrivateEventSupplierRow {
  id: string;
  event_id: string;
  role: string | null;
  name: string;
  phone: string | null;
  sort_order: number;
  created_at: string;
}
