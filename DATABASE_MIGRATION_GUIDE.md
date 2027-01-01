# Neon migration and grants

## Scope

The existing PostgreSQL schema and 009 migrations remain unchanged. No old ledger, receipt, publication, subscription or message rows are removed by the upgrade. Legacy financial records stay available to the database owner and are deliberately excluded from the manual register. Historical tables are not converted into new verified contributions.

## Procedure

1. Record the v9 application version, grants, counts and sums by environment. Stop writes during cutover. Create an encrypted full backup, prove an isolated restore and test on a separate Neon branch. Do not copy private production data into a general preview.
2. Use the owner for DDL. Existing v9 installations should already have postgres/schema.sql and postgres/009.sql. For an empty branch run them in that order. Do not run postgres/seed.sql on a hosted database. It is a PGlite test fixture. The legacy import utility is not a backup tool.
3. Provision two non-owner login principals named dhanoa_app and dhanoa_staff. Do not grant them ownership, role creation, inherited administrative roles, schema creation or bypass rights. Do not assign either login to a person. Confirm untrusted roles cannot create objects in public. Secure the owner and login credentials outside the repository.
4. Apply postgres/010.sql, then postgres/access.sql as owner. The latter revokes historical runtime grants and separates the public app from the authenticated staff service. Review existing inherited and PUBLIC grants on upgraded databases. Use separate TLS pooled connection strings in DATABASE_URL and STAFF_DATABASE_URL for the same isolated database. Never expose either in client variables.
5. Confirm exactly one authorised identity in trust_manager. The owner can assign it using the parameterised statement below. Bind the verified Access email securely.

```sql
insert into trust_manager(singleton,email,enabled) values(true,lower($1),true)
on conflict(singleton) do update set email=excluded.email, enabled=true;
```

6. Run /api/health and the staging checklist. Compare historical totals and donor counts privately. Confirm the app cannot read transfer rows, drafts or old gifts. Test access denial, duplicate reference submission, verification, rejection, receipt printing, publication and withdrawal using synthetic data. Only then schedule the controlled cutover.

## Data map

- transfers holds integer paise, reported and credited dates, normalised reference, optional donor details, state, reviewer, rejection reason and issuance fields. A partial unique index prevents two active claims per stage and normalised reference. The ID is generated in PostgreSQL.
- report_transfer inserts a pending record or ignores a duplicate, with an audit event in the same database transaction. decide_transfer locks the enabled manager row and uses conditional state updates. Its successful decisions and recorded conflicts are atomic with their history.
- transfer_history stores submissions, duplicate events, reads and decisions. staff_events retains session and list reads. changes stores publication actions. The manager can view the most recent events and page through activity. The app has no delete path for history.
- public_articles limits the anonymous login to published rows. Existing cover, reader, message, opt-in traffic and rate-limit storage remain in place.
- Receipt fields remain in the transfer record. Reprinting uses the current layout, name and logo plus saved wording and record fields. Retain an approved PDF privately if exact visual archival is required. Sequence gaps can occur. The number is a unique reference, not a claim of statutory numbering.

Run postgres/maintenance.sql from a controlled daily owner job after review. It removes expired limits and analytics outside the 90-day window and clears expired legacy claims. It does not purge financial records. See ROLLBACK_AND_RECOVERY.md for safe deactivation.
