-- The private events' summary report does not name a floor manager after all.
alter table private_events drop column if exists report_floor_manager;
