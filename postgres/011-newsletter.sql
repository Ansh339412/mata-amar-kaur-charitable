-- Newsletter settings and custom campaigns managed by the owner without code changes.
begin;
create table if not exists public.newsletter_settings (
  singleton boolean primary key default true check (singleton),
  auto_send_welcome boolean not null default true,
  eyebrow text not null default 'Welcome to Dhanoa Welfare',
  welcome_subject text not null default 'Welcome to Mata Amar Kaur Charitable Society updates',
  welcome_body text not null default 'Thank you for subscribing to Dhanoa Welfare Society updates. You will receive our latest community, school, and relief news here.',
  cta_label text not null default 'Confirm & Visit Website →',
  cta_url text not null default '',
  updated_at timestamptz not null default now(),
  updated_by text
);

alter table public.newsletter_settings add column if not exists eyebrow text not null default 'Welcome to Dhanoa Welfare';
alter table public.newsletter_settings add column if not exists cta_label text not null default 'Confirm & Visit Website →';
alter table public.newsletter_settings add column if not exists cta_url text not null default '';

insert into public.newsletter_settings (singleton) values (true) on conflict do nothing;

create table if not exists public.newsletter_campaigns (
  id bigint generated always as identity primary key,
  eyebrow text not null default 'Society Dispatch',
  subject text not null check (length(trim(subject)) between 1 and 200),
  body text not null check (length(trim(body)) between 1 and 20000),
  cta_label text not null default 'Explore Our Programmes →',
  cta_url text not null default '',
  status text not null default 'draft' check (status in ('draft', 'sent')),
  sent_count int not null default 0,
  created_by text not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

alter table public.newsletter_campaigns add column if not exists eyebrow text not null default 'Society Dispatch';
alter table public.newsletter_campaigns add column if not exists cta_label text not null default 'Explore Our Programmes →';
alter table public.newsletter_campaigns add column if not exists cta_url text not null default '';

revoke all on public.newsletter_settings, public.newsletter_campaigns from public;
commit;
