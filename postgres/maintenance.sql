-- Schedule daily as database owner. Existing receipts and refunds are retained.
begin;
delete from page_visits where day < (now() at time zone 'Asia/Kolkata')::date - 89;
delete from request_buckets where expires <= now();
update gifts set claim_hash=null where claim_hash is not null and created<=now()-interval '1 hour';
commit;
