# v10 · Bank transfer release candidate

The baseline was the original v9 source at 64e4c0a and its 1 January 2027 review. The v9 tree remains unchanged and the Git bundle includes its eight baseline commits. The named v9 review and prior audit remain accessible through history.

- Replaced the online transaction and reversal interface with approved transfer guidance, optional reports and single-manager reconciliation. Retained historical schema and records. Nothing submits money from this application.
- Added separate PostgreSQL logins, a published-content view, audited SQL decisions, duplicate protection, immutable receipt fields and forward-compatible revocation.
- Updated the homepage, editorial typography, programme navigation, governance guidance, illustration labels, policy content, actionable empty states, transfer help and motion. Replaced old return instructions with /transfer-help.
- Retained the editor, publication scheduling, revision conflict detection, cover uploads and opt-in traffic. Reworked the staff register, authorisation checks, review dialog, history and printable documents.
- Added preview approval guards, Access tests, browser workflow and responsive checks, an approval register and deployment documentation. Removed retired runtime variables, browser providers and obsolete transaction test fixtures.
- A full path-level diff inventory is supplied in CHANGED_FILES.txt.
