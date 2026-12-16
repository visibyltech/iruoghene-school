# Security Specification — Irugene Demonstration School

## 1. Data Invariants
1. **Admissions Integrity**: An application created in `/admissions/{applicationId}` MUST initialize with `paymentStatus == "unpaid"`, `reviewStatus == "submitted"`, `feeAmountNgn == 5000`, `adminNotes == ""`, and server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
2. **PII Isolation**: `/admissions/{applicationId}` and `/contact_messages/{messageId}` contain personal data (emails, phone numbers, home addresses, student DOBs, uploaded documents). Public `get` and `list` queries on these collections are strictly forbidden—only verified school administrators (`isAdmin()`) or the authenticated applicant (`applicantUid == request.auth.uid`) may read them.
3. **Reference Status Lookup**: `/admission_status/{referenceCode}` stores zero PII (only `referenceCode`, `section`, `classApplyingFor`, `studentInitials`, `paymentStatus`, `reviewStatus`, `statusNote`, `updatedAt`). `allow list` is `false` so records cannot be enumerated; `allow get` requires knowing the exact `referenceCode`. Creation requires atomic existence of the parent `/admissions/{applicationId}` via `existsAfter()`.
4. **Payment Verification Gate**: Parents cannot self-mark `paymentStatus` as `"paid"`. Submitting a bank transfer receipt or Paystack transaction reference writes to `/payment_submissions/{submissionId}` with `verificationState == "pending_verification"` and `exists()` verification of the parent application; only `isAdmin()` can verify and mark an application `"paid"`.
5. **Published Content Enforcement**: `/news_events/{articleId}` restricts public `get` and `list` to `resource.data.published == true`. Unpublished drafts are readable only by `isAdmin()`.
6. **Privilege Escalation Prevention**: Only verified administrators (`exists(/databases/$(database)/documents/admins/$(request.auth.uid))` or verified bootstrap email `usitakatelvin@gmail.com` with `email_verified == true`) can manage `school_settings`, `gallery_photos`, `news_events`, `admissions` reviews/payments, `contact_messages`, and `admins`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield `PERMISSION_DENIED`)
1. **Self-Marked Paid Admission**: Creating `/admissions/app_1` with `paymentStatus: "paid"`.
2. **Self-Admitted Application**: Creating `/admissions/app_2` with `reviewStatus: "admitted"`.
3. **Shadow Field Injection on Admission**: Creating `/admissions/app_3` with an extra ghost field `isVerified: true`.
4. **Orphaned Status Record**: Creating `/admission_status/IDS-2026-FAKE1` without atomically creating its `/admissions/{applicationId}` document.
5. **Admission Status Enumeration**: Running `list` on `/admission_status` or `/admissions` as an unauthenticated visitor.
6. **PII Scraping on Contact Messages**: Running `get` or `list` on `/contact_messages` as a non-admin user.
7. **Unverified Admin Email Spoof**: Attempting admin write with `request.auth.token.email == "usitakatelvin@gmail.com"` when `email_verified == false`.
8. **Role Self-Escalation**: Writing `/admins/{uid}` as a non-admin signed-in user.
9. **ID Poisoning**: Creating `/gallery_photos/invalid$id!with/1500_chars...` failing `isValidId()`.
10. **Gallery Injection by Non-Admin**: Creating or deleting `/gallery_photos/{id}` as an unauthenticated or non-admin user.
11. **Draft News Leak**: Reading `/news_events/{draftId}` where `published == false` as a public visitor.
12. **Payment Verification Bypass**: Creating `/payment_submissions/sub_1` with `verificationState: "verified"` or updating `/admission_status/{ref}` as a non-admin.
