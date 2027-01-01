# Pre-launch placeholder register · Dhanoa Welfare v10

**Release decision — hold.** Every row needs an owner decision. “Feature” means the named feature must stay unpublished or off until approval. “Yes” blocks the whole public launch. The approval roles below are recommendations for the organisation. They do not grant application access.

Record approval dates and evidence in the organisation’s controlled records. Keep passwords, keys, donor details, bank statements and private credentials out of this document.

| Required information or approval | Placeholder | Location | Visibility | Approver | Blocks |
|---|---|---|---|---|---|
| Official organisation name and spelling | [OFFICIAL NAME] | data.ts, metadata, footer, receipt | Public and private receipt | Governing body | Yes |
| Logo and reproduction rights | [APPROVED LOGO] | trust.svg, ui.tsx, receipt | Public | Governing body | Yes |
| Phone and email | Supplied · +91 98143 92265 · anshpreetoneplus@gmail.com | data.ts, /contact, /visit | Public | Office lead | Confirm calls and email delivery before launch |
| Office address, hours and directions | [OFFICE AND HOURS] | data.ts, /visit, map | Public | Office lead | Yes |
| Branch locations and roles | [BRANCH DETAILS] | /branches | Public | Governing body | Feature |
| Named leaders, titles, photos and consent | [LEADERSHIP LIST] | /operators, data.ts | Public | Governing body and individuals | Feature |
| Governance process and registration evidence | [APPROVED GOVERNANCE RECORDS] | /trust, /board, /about | Public excerpts | Governing body | Yes for governance text. No registration claim without proof |
| Account holder | [ACCOUNT HOLDER NAME] | BANK_PUBLIC_JSON.holder, /giving | Public after approval | Bank signatory | Feature |
| Bank | [BANK NAME] | BANK_PUBLIC_JSON.bank, /giving | Public after approval | Bank signatory | Feature |
| Designated receiving account | [ACCOUNT NUMBER] | BANK_PUBLIC_JSON.number, /giving | Public after approval | Bank signatory | Feature |
| Routing code | [IFSC CODE] | BANK_PUBLIC_JSON.ifsc, /giving | Public after approval | Bank signatory | Feature |
| Branch | [BRANCH NAME] | BANK_PUBLIC_JSON.branch, /giving | Public after approval | Bank signatory | Feature |
| Currency, transfer conditions and eligibility | [APPROVED TRANSFER INSTRUCTIONS] | BANK_PUBLIC_JSON.instructions, /giving | Public | Treasurer and governing body | Feature |
| Donation enquiries | [DONATION CONTACT DETAILS] | BANK_PUBLIC_JSON.contact, /giving | Public | Treasurer | Feature |
| Collection approval, field rules and correction process | [REFERENCE FORM APPROVAL] | REFERENCE_FORM, /giving | Public form and private reports | Treasurer and privacy lead | Feature |
| Statement reconciliation, disputes and bank access | [REVIEW PROCEDURE] | Staff Manager and internal procedure | Private | Bank signatory | Feature |
| Receipt issuer, wording, numbering and distribution | [APPROVED RECEIPT WORDING] | RECEIPT_TEXT, Staff Manager | Private | Treasurer and accountant | Feature |
| Programme scope and volunteering | [PROGRAMME COPY] | pages.txt, Front.tsx, programme and participation pages | Public | Programme leads | Yes |
| Partnerships and acknowledgements | [APPROVED NAMES] | /partners, /supporters | Public | Partners and governing body | Feature |
| Original images, permissions, captions and alternative text | [LICENSED IMAGES AND RELEASES] | public WebP, covers and programme pages | Public assets, private evidence | Rights holders and safeguarding lead | Yes for displayed images |
| Event and gallery records | [APPROVED ALBUMS] | /gallery, /photos, /archive, /camps | Public | Safeguarding lead | Feature |
| News and article sources, dates and author approval | [APPROVED PUBLICATIONS] | trust_articles, /news, /blog | Public after publication | Editorial lead | Feature |
| Impact metrics, dates and calculation method | [VERIFIED STATISTICS] | Future public reporting | Public | Governing body | Feature |
| Privacy, cookies and visitor counting | [PRIVACY NOTICE AND CONSENT] | policies.tsx, arrival.tsx | Public | Privacy lead | Yes |
| Terms and donation conditions | [APPROVED TERMS] | /terms, /transfer-help | Public | Governing body and adviser | Yes |
| Retention, access, export and deletion schedules | [RETENTION SCHEDULE] | Neon, mail, logs, backups, /privacy | Private and public notice | Privacy lead | Yes |
| Enquiry reviewer and response process | [CONTACT HANDLER] | messages, /contact | Private | Office lead | Yes |
| Domain, ownership, aliases and DNS | [VERIFIED DOMAIN] | SITE_URL and DNS zone | Public domain, private controls | Domain owner | Yes |
| Pages project, preview policy, production branch, TLS and WAF | [CLOUDFLARE CONFIGURATION] | Pages settings | Private | Infrastructure owner | Yes |
| Branch isolation, restricted login grants and migrations | [NEON CONFIGURATION] | Runtime bindings | Private | Database owner | Yes |
| Identity issuer, audience, enabled email, MFA and revocation | [ACCESS SETTINGS] | Access and trust_manager | Private | Security owner | Yes |
| Verified sender, unsubscribe, bounce handling and test delivery | [MAIL CONFIGURATION] | Resend and Functions | Private configuration | Mail administrator | Yes while signup is visible |
| Backup frequency, restoration targets, exercise and incident contacts | [RECOVERY PLAN] | Backup store and incident log | Private | Database owner and governing body | Yes |
| Hosted QA and release record | [SIGNED RELEASE CHECKLIST] | Deployment log | Private | Release owner | Yes |
