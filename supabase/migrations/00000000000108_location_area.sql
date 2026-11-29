-- The sketch holds the reception area as well as the hall, and each has its own
-- stands. A stand (or table) now says where it is worked; it defaults to the hall.
alter table locations add column if not exists area text not null default 'hall'
  check (area in ('reception', 'hall'));
