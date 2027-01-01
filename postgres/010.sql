-- Apply as owner, on each isolated environment. Previous financial tables remain intact.
begin;
create table if not exists public.transfers(
 id uuid primary key default gen_random_uuid(), stage text not null check(stage in ('production','preview')),
 reference text not null check(reference ~ '^[A-Z0-9]{6,40}$'),
 amount integer not null check(amount between 1 and 1000000000),
 sent date not null, purpose text not null check(length(purpose) between 1 and 80),
 donor text check(length(donor)<=90), email text check(length(email)<=254),
 created timestamptz not null default now(),
 status text not null default 'pending' check(status in ('pending','verified','rejected','issued')),
 reviewer text, reviewed timestamptz, reason text, credited date,
 issuer text, issued timestamptz, receipt text unique, wording text,
 check ((status='pending')=(reviewed is null) and (reviewed is null)=(reviewer is null)),
 check ((status='rejected')=(reason is not null) and length(trim(reason)) between 5 and 350),
 check ((status in ('verified','issued'))=(credited is not null)),
 check ((status='issued')=(receipt is not null) and (receipt is null)=(issued is null) and (receipt is null)=(issuer is null) and (receipt is null)=(wording is null))
);
create unique index if not exists one_active_transfer on transfers(stage,reference) where status<>'rejected';
create index if not exists transfer_queue on transfers(stage,status,created desc);
create table if not exists public.transfer_history(
 seq bigint generated always as identity primary key, transfer_id uuid references public.transfers(id),
 stage text not null, actor text not null, action text not null, at timestamptz not null default now()
);
create index if not exists transfer_events on transfer_history(transfer_id,seq desc);
create sequence if not exists public.transfer_receipt_number;
revoke all on transfers,transfer_history,transfer_receipt_number from public;
create or replace function public.report_transfer(s text,r text,a int,d date,p text,n text,e text)
returns void language plpgsql security definer set search_path=pg_catalog,public as $$
declare k uuid;
begin
 if d>(now() at time zone 'Asia/Kolkata')::date then raise exception 'Invalid date'; end if;
 insert into public.transfers(stage,reference,amount,sent,purpose,donor,email)
 values(s,r,a,d,p,n,e) on conflict do nothing returning id into k;
 insert into public.transfer_history(transfer_id,stage,actor,action) values(k,s,'Public',case when k is null then 'duplicate ignored' else 'submitted' end);
end $$;
create or replace function public.decide_transfer(who text,s text,k uuid,op text,ref text,a int,d date,note text)
returns boolean language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 perform 1 from public.trust_manager where email=who and enabled for share;
 if not found then return false; end if;
 if op='verify' then
 update public.transfers set status='verified',reviewed=now(),reviewer=who,credited=d
 where stage=s and id=k and status='pending' and reference=ref and amount=a
 and d between sent and (now() at time zone 'Asia/Kolkata')::date;
 elsif op='reject' then
 update public.transfers set status='rejected',reviewed=now(),reviewer=who,reason=note where stage=s and id=k and status='pending' and length(trim(note)) between 5 and 350;
 elsif op='issue' then
 update public.transfers set status='issued',issuer=who,issued=now(),wording=note,
 receipt=(case when s='production' then 'DW-' else 'SAMPLE-' end)||nextval('public.transfer_receipt_number')::text
 where stage=s and id=k and status='verified' and length(trim(note)) between 1 and 900;
 else return false; end if;
 if not found then
 insert into public.transfer_history(transfer_id,stage,actor,action) select id,s,who,'blocked '||op from public.transfers where stage=s and id=k;
 return false;
 end if;
 insert into public.transfer_history(transfer_id,stage,actor,action) values(k,s,who,op);
 return true;
end $$;
revoke all on function public.report_transfer(text,text,int,date,text,text,text),public.decide_transfer(text,text,uuid,text,text,int,date,text) from public;
commit;
