# Manual donation procedure

## Approval switches

The site cannot initiate a transfer or read a bank statement. Only the organisation can approve publication. The offline public file shows literal placeholders for design review. The hosted endpoint returns null until BANK_APPROVED is yes and every required value passes validation. Supply BANK_PUBLIC_JSON as a runtime JSON object containing only approved public strings. Never store login material there. The published content is public by design.

```json
{
  "holder":"[ACCOUNT HOLDER NAME]",
  "bank":"[BANK NAME]",
  "number":"[ACCOUNT NUMBER]",
  "ifsc":"[IFSC CODE]",
  "branch":"[BRANCH NAME]",
  "instructions":"[APPROVED TRANSFER INSTRUCTIONS]",
  "contact":"[DONATION CONTACT DETAILS]"
}
```

Preserve leading zeros. The implementation expects 6–24 digits and a standard 11-character IFSC. A format check cannot validate account ownership. Have the authorised signatory independently check every displayed field and test the copy controls after configuration. Use REFERENCE_FORM set to yes only after the collection process and privacy notice are approved. Set RECEIPTS_APPROVED to yes and supply RECEIPT_TEXT only after approval of the complete printed layout, identifier scheme and wording. Leaving switches unset disables each capability. Preview must use isolated, synthetic records only.

## Visitor journey

1. Read /giving and compare the beneficiary details in your own banking channel. Stop if anything differs. The website never requests bank credentials or uploads.
2. Complete any transfer outside this site. The optional report takes the reference, INR amount, transfer date, programme preference and consent. Name and email are optional. Only submit after making a transfer. References accept 6–40 letters or digits after removing spaces and hyphens. The technical input range is ₹0.01–₹10,000,000 with up to two decimals. Confirm these limits and supported reference formats before enabling the form.
3. A 202 response acknowledges submission for review only. Identical active references receive the same response without exposing donor or status information. If submission fails, keep the bank record and contact the society. Never transfer again solely because the website timed out.

## Manager procedure

The single manager opens /manage/ through Access. Search by reference, programme or receipt. Reporting periods follow submission dates in India. Total credited sums verified and issued rows once. Unverified amounts never increase that total.

| Starting state | Required action | Result |
|---|---|---|
| New report | Public submission passes gates and validation | Pending Verification |
| Pending Verification | Inspect the actual bank credit, enter the reference and INR amount again, enter the statement date, attest and confirm | Verified only if reference and amount match, the credit date is valid and the record is still pending |
| Pending Verification | Record a reason of 5–350 characters and confirm | Rejected. No receipt permitted. A corrected report may be submitted |
| Verified | Check the name, amount, approved wording and confirm issuance | Receipt Issued once, with a server-assigned number, timestamp and issuer |
| Receipt Issued | Open the record again and request its receipt | Existing document, with a print or save-to-PDF option. No new issuance |

A screenshot, reference, name or email is insufficient evidence of ownership. Independently establish that the sender may receive the receipt. Use an approved private delivery channel. There is no public receipt URL or automatic email delivery. A receipt records the contribution and is not a tax certificate. Never include unrelated banking data in notes. If a reference is claimed by the wrong person, investigate before rejecting the incorrect pending report. Never verify a mismatched statement record. Escalate issued-record errors to the organisation's accounting owner. There is no routine reversal or editing of an issued receipt.

For practice, open preview/Staff-Demo.html. Select the first row. Match PRACTICE0000 for 2500 INR with credit date 1 January 2026 or later, then issue and print a sample. Reject the second record with a reason. Reload to reset. This simulation cannot modify Neon or send email.
