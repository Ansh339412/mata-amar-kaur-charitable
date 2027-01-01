-- After stopping new writes and restoring the previous worker. Retain all evidence.
begin;
revoke all on checkout_intents,staff_events from dhanoa_app;
revoke usage on sequence staff_events_id_seq from dhanoa_app;
commit;
-- Reapply access.sql before rolling forward. Reconcile outstanding intents first.
