-- Store optional international phone number with country code on contact messages.
begin;
alter table public.messages add column if not exists phone text;
commit;
