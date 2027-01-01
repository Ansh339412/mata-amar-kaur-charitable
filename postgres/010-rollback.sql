-- Stop writes first. Retain the tables and original evidence.
begin;
revoke execute on function public.report_transfer(text,text,int,date,text,text,text) from dhanoa_app;
revoke execute on function public.decide_transfer(text,text,uuid,text,text,int,date,text) from dhanoa_staff;
revoke all on public.transfers,public.transfer_history from dhanoa_staff;
commit;
