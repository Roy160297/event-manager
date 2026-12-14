-- The private events' summary report also names the floor manager.
alter table private_events add column if not exists report_floor_manager text;
