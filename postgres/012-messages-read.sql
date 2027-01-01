-- Track read/unread status on contact form messages for owner notifications.
begin;
alter table public.messages add column if not exists read_at timestamptz;
commit;
