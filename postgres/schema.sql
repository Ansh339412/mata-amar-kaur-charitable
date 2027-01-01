begin;
create table if not exists public.trust_articles (
 id bigint generated always as identity primary key,
 kind text not null check (kind in ('news','blog')),
 slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=100),
 title text not null check (length(trim(title)) between 1 and 180),
 topic text not null check (length(topic) between 1 and 70),
 summary text not null check (length(summary) between 1 and 450),
 body text not null check (length(trim(body)) between 1 and 60000),
 image text not null default 'schools' check (image in ('schools','students','trees','relief')),
 published_at timestamptz default null,
 unique(kind,slug)
);
create index if not exists trust_publication on public.trust_articles(kind,published_at desc,slug);
alter table trust_articles add column if not exists revision int not null default 1;
alter table trust_articles add column if not exists updated_at timestamptz not null default now();
create table if not exists trust_manager(
 singleton boolean primary key default true check(singleton),
 email text unique not null check(email=lower(trim(email)) and length(email)>0),
 enabled boolean not null default true
);
create table if not exists changes(id bigint generated always as identity primary key,actor text not null,article bigint not null,revision int not null,action text not null,at timestamptz not null default now());
create table if not exists messages(id bigint generated always as identity primary key,name text not null,email text not null,body text not null,created timestamptz default now());
create table if not exists readers(id bigint generated always as identity primary key,email text unique not null,token text unique not null,active int default 0,created timestamptz default now());
create table if not exists gifts(id text primary key, payment text unique,amount int not null check(amount>0),purpose text not null,mode text not null check(mode in ('live','test')),status text default 'created' check(status in ('created','captured')),created timestamptz default now(),captured_at timestamptz);
create index if not exists gift_date on gifts(mode,created desc);
create table if not exists request_buckets(bucket text primary key,hits integer not null,expires timestamptz not null);
revoke all on trust_articles,trust_manager,changes,messages,readers,gifts,request_buckets from public;
alter table gifts add column if not exists donor_name text;
alter table gifts add column if not exists claim_hash text;
alter table gifts add column if not exists receipt_no text;
alter table gifts add column if not exists document text;
update gifts set receipt_no='MAK-'||payment where payment is not null and status='captured' and receipt_no is null;
create unique index if not exists receipt_number on gifts(receipt_no);
create table if not exists refund_log(
 payment text primary key references gifts(payment), request_id uuid unique not null,
 amount int not null check(amount>0), reason text not null, actor text not null,
 state text not null check(state in ('review','pending','processed','failed')),
 gateway_id text unique,created timestamptz not null default now(),updated timestamptz not null default now()
);
create table if not exists page_visits(
 day date not null,visitor uuid not null,page text not null,views int not null default 1,
 primary key(day,visitor,page)
);
alter table trust_articles add column if not exists cover text;
alter table trust_articles add column if not exists alt text;
alter table messages add column if not exists phone text;
revoke all on refund_log,page_visits from public;
commit;
