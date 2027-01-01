-- Additive. Run after schema.sql, before access.sql, as owner.
begin;
create table if not exists checkout_intents(
 token_hash text primary key, mode text not null check(mode in ('test','live')),
 amount int not null check(amount between 1000 and 10000000), purpose text not null,
 gateway_receipt uuid not null unique, gift text unique references gifts(id),
 created timestamptz not null default now()
);
create table if not exists staff_events(
 id bigint generated always as identity primary key,
 actor text not null, action text not null check(action in ('read_receipt','read_ledger','session','refund_attempt')),
 target text, created timestamptz not null default now()
);
revoke all on checkout_intents,staff_events from public;
create index if not exists outstanding_checkouts on checkout_intents(created) where gift is null;
create index if not exists staff_events_created on staff_events(created);
commit;
