-- The reception always has the same four stands, whatever the hall's sketch
-- shows, so they are no longer places drawn from the sketch: "station" becomes
-- a duty of the reception phase (no location), like the door or hall prep.
-- Stands in the hall stay locations from the sketch.
alter table waiter_assignments drop constraint if exists waiter_assignments_duty_has_no_location;
alter table waiter_assignments add constraint waiter_assignments_duty_has_no_location
  check (
    location_id is not null
    or role in ('runner', 'clearing', 'piloting', 'hall_prep', 'door', 'family_waiter', 'hostess', 'barista', 'joker', 'station')
  );

-- Reception placements on the sketch's stands are replaced by the duty.
delete from waiter_assignments where phase = 'reception' and location_id is not null;
