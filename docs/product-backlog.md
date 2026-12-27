# Product Backlog
## Expense Management & Smart Bill Splitting Platform

**Source PRD:** [docs/PRD.md](PRD.md)  
**Backlog version:** 1.0  
**Status:** Implementation-ready draft pending confirmation of working assumptions  
**Architecture constraint:** Do not change the approved technical architecture.

This backlog converts the PRD into epics, stories, rules, and tests. It does not authorize coding by itself.

---

## 1. Inspection findings

The following gaps were identified before writing stories.

### 1.1 Document status

- The PRD is marked **Proposed**. The customer approval block is blank.
- This conversation treats the PRD as the working product scope, but unresolved items remain.

### 1.2 Current product state

Implemented so far:

- Laravel API and React frontend foundations
- PostgreSQL, Redis, Docker Compose
- Health and readiness checks

Not implemented:

- Authentication, groups, guests, expenses, balances, settlements, dashboard, notifications, activity history

### 1.3 Missing or conflicting requirements

| ID | Gap | Why it blocks unambiguous implementation |
|---|---|---|
| GAP-01 | PRD open decisions 1–10 are unanswered | Permissions, settlements, notifications, and MVP scope stay ambiguous |
| GAP-02 | Detailed role permissions are deferred | Developers cannot infer who may edit, delete, invite, or settle |
| GAP-03 | Currency, minor units, and rounding are unspecified | Financial accuracy cannot be tested without a rounding policy |
| GAP-04 | Remainder allocation for equal/percentage/share splits is unspecified | Shares must equal the total, including leftover paise |
| GAP-05 | Single payer vs multiple payers is unspecified | Expense model and balance math change if multiple payers are allowed |
| GAP-06 | Whether a payer must also be a participant is unspecified | Common case: one person pays but does not consume |
| GAP-07 | Guest as payer is unspecified | Guest participants are first-class in expenses |
| GAP-08 | Custom split is in PRD 6.5 but omitted from the Phase 1 list | Scope conflict |
| GAP-09 | Receipt attach is in PRD 6.4, but receipt upload is Phase 2 | Scope conflict |
| GAP-10 | Debt simplification is described as a suggestion, not a ledger rewrite | Need to know whether suggestions are advisory |
| GAP-11 | Settlement confirmation by both parties is open | Affects settlement state machine |
| GAP-12 | Cross-group netting is unspecified | Users may belong to many groups |
| GAP-13 | Invitation channel for registered members is unspecified | Email vs in-app vs share link |
| GAP-14 | Password policy, email verification, and session lifetime are unspecified | Auth stories need measurable rules |
| GAP-15 | Account preferences are listed but not defined | Cannot implement an empty preference set |
| GAP-16 | Duplicate-transaction prevention mechanism is unspecified | Reliability rule exists without a product definition |
| GAP-17 | Platform Admin capabilities are undefined for MVP | Role exists without stories |
| GAP-18 | Delete vs archive for groups, members, and expenses is unspecified | History and balances depend on this |
| GAP-19 | Timezone for expense dates is unspecified | “Yesterday” and monthly summaries need a clock |
| GAP-20 | Over-settlement and reverse payments are unspecified | Settlement must not create incorrect balances |

Until stakeholders confirm otherwise, this backlog uses the working assumptions in section 3. Those assumptions are explicit so developers do not invent rules.

---

## 2. Scope split

### 2.1 MVP / Phase 1

- Registration, login, logout, password reset, profile
- Groups, membership, guest participants
- Shared expenses with equal, exact, percentage, and share-based splits
- Balance projections, debt simplification suggestions
- Full and partial settlement recording
- Basic dashboard, expense history, search and filter
- In-app notifications
- Activity history
- Mobile-responsive web UI

### 2.2 Phase 2

- Personal expenses, budgets, advanced dashboard, analytics
- Receipt upload and storage
- Recurring expenses
- AI categorization and spending insights
- Improved reminders, exportable reports

### 2.3 Phase 3

- AI financial assistant and natural-language expense creation
- Receipt extraction, duplicate detection, unusual-spend alerts
- Advanced settlement recommendations
- Item-level splitting

### 2.4 Phase 4 / out of MVP

- Payment gateways, UPI, bank integrations
- Native mobile apps
- Multi-currency
- Premium billing
- Guest-to-account linking, unless later promoted

### 2.5 Explicit MVP exclusions

- Receipt attachments
- Personal expenses and budgets
- Recurring expenses
- AI features
- Email/SMS/push notification channels
- Direct money movement
- Multi-currency
- Platform Admin console

---

## 3. Working assumptions

These defaults unblock implementation. They remain **unconfirmed** until product owners accept or replace them.

| ID | Topic | Working assumption |
|---|---|---|
| WA-01 | Edit others’ expenses | Only the expense creator and a group admin may edit or delete an expense |
| WA-02 | Edit approval | No member-approval workflow in MVP; every change is written to activity history |
| WA-03 | Guest summaries | Guests do not receive shareable public summaries in MVP |
| WA-04 | Free-plan limits | No group or participant caps in MVP |
| WA-05 | AI in MVP | None |
| WA-06 | Settlement confirmation | One authorized user records the settlement; both parties can see it; no second-party confirm step |
| WA-07 | Dashboard | MVP dashboard shows shared-group money only |
| WA-08 | Recurring expenses | Phase 2 |
| WA-09 | Notification channels | In-app only |
| WA-10 | Premium | Out of MVP |
| WA-11 | Currency | INR only. Store integer paise. Display rupees with 2 decimal places |
| WA-12 | Timezone | Store timestamps in UTC. Expense date is a calendar date in `Asia/Kolkata` unless the user profile later stores a timezone |
| WA-13 | Payers | Exactly one payer per expense. The payer may be a registered member or a guest. The payer does not have to be a participant |
| WA-14 | Participants | At least one participant. Participants may be registered members or guests in the same group |
| WA-15 | Custom split | MVP treats custom split as exact-amount split. A separate custom method is not built |
| WA-16 | Receipts | Phase 2 |
| WA-17 | Debt simplification | Advisory suggestions only. Canonical balances remain the source of truth until a settlement is recorded |
| WA-18 | Cross-group netting | No netting across groups in MVP |
| WA-19 | Invitations | Registered users are added by email if an account exists; otherwise the admin must add a guest or wait until the person registers. No outbound email in MVP |
| WA-20 | Auth policy | Password minimum 8 characters. Email verification is not required in MVP. Session uses the approved SPA cookie model |
| WA-21 | Preferences | MVP profile fields: name, email, password change. No extra preference center |
| WA-22 | Duplicate prevention | Client sends an idempotency key for expense create and settlement create. Replays return the original result |
| WA-23 | Platform Admin | No MVP admin console |
| WA-24 | Deletion | Expenses and settlements are soft-deleted. Groups are archived, not hard-deleted, once they contain financial records |
| WA-25 | Over-settlement | A settlement amount must be greater than 0 and must not exceed the payer’s current group amount owed or the receiver’s current group amount receivable |

---

## 4. Roles and permissions

| Action | Registered user | Group admin | Group member | Guest | Platform admin |
|---|---|---|---|---|---|
| Register / login / manage own profile | Yes | Yes | Yes | No | N/A in MVP |
| Create group | Yes | Yes | Yes | No | No |
| View group | If member | Yes | Yes | No | No |
| Update group settings | No | Yes | No | No | No |
| Add/remove members or guests | No | Yes | No | No | No |
| Promote/demote admin | No | Yes | No | No | No |
| Create expense | No | Yes | Yes | No | No |
| Edit/delete expense | No | Yes | Own expenses only | No | No |
| View balances and history | If member | Yes | Yes | No | No |
| Record settlement | No | Yes | If payer or receiver | No | No |
| View activity history | If member | Yes | Yes | No | No |

Additional rules:

- A group must always have at least one admin.
- A guest cannot authenticate, receive notifications, or perform actions.
- Users must not read or mutate another group’s data.

---

## 5. Global financial rules

These rules apply to every money story.

1. Persist money as integer paise. Never persist binary floating-point amounts.
2. Display amounts in INR with exactly 2 decimal places.
3. An expense total must be greater than 0.
4. The sum of participant shares must equal the expense total exactly, in paise.
5. Negative shares are invalid.
6. Zero-share participants are allowed only when the split method explicitly assigns zero; they are still recorded as participants.
7. All balance-changing writes run in one database transaction with the projection update.
8. Editing or soft-deleting an expense or settlement must reverse and reapply projections.
9. Canonical balances are derived from expenses and settlements, not from simplified suggestions.
10. For a group, the sum of all participant net balances must equal 0.
11. Net balance interpretation:
    - Positive: the participant should receive money
    - Negative: the participant owes money
    - Zero: settled
12. Pairwise view: if A paid an expense, each other participant owes A their share, minus any settlements.
13. Debt simplification may reduce the number of suggested payments, but the suggested payments must settle the same net balances.
14. Idempotent create requests must not create a second expense or settlement.
15. Unauthorized users receive no group financial data.

### 5.1 Split algorithms

**Equal split**

- `base = total_paise DIV participant_count`
- `remainder = total_paise MOD participant_count`
- Sort participants by stable participant ID ascending
- The first `remainder` participants each receive `base + 1` paise
- Everyone else receives `base` paise

Example: ₹100.00 among 3 people = 10000 paise. Shares: 3334, 3333, 3333.

**Exact amount split**

- Each participant is assigned an integer paise amount
- Sum of assigned amounts must equal total paise
- Amounts must be `>= 0`

**Percentage split**

- Each participant is assigned a percentage with up to 2 decimal places
- Percentages must sum to 100.00
- Compute raw share = `total_paise * percentage / 100`
- Allocate using largest remainder:
  1. Give each participant `floor(raw share)`
  2. Distribute leftover paise by largest fractional remainder
  3. Tie-break by stable participant ID ascending

**Share-based split**

- Each participant is assigned a positive integer share weight
- `unit = total_paise / sum(weights)` is not stored as float
- Compute raw share = `total_paise * weight / sum(weights)`
- Allocate leftover paise with the same largest-remainder method as percentage split

### 5.2 Settlement effect

If participant P pays amount X to participant R:

- P net balance increases by X
- R net balance decreases by X
- Group net sum remains 0

---

## 6. Epic index

| Epic | Name | MVP priority |
|---|---|---|
| EPIC-01 | Authentication and profile | P0 |
| EPIC-02 | Group management | P0 |
| EPIC-03 | Guest participants | P0 |
| EPIC-04 | Expense management | P0 |
| EPIC-05 | Expense splitting | P0 |
| EPIC-06 | Balances | P0 |
| EPIC-07 | Debt simplification | P0 |
| EPIC-08 | Settlements | P0 |
| EPIC-09 | Dashboard, search, and history | P1 |
| EPIC-10 | Notifications | P1 |
| EPIC-11 | Activity history | P1 |
| EPIC-12 | Phase 2 smart expense management | P2 |
| EPIC-13 | Phase 3 intelligence | P2 |
| EPIC-14 | Phase 4 expansion | P2 |

---

## 7. EPIC-01 Authentication and profile

### US-01.01 Register

**Story:** As a visitor, I want to create an account, so that I can manage shared expenses securely.

**Priority:** P0  
**Dependencies:** None

**Functional requirements**

- Collect name, email, password, and password confirmation.
- Create a registered user who can authenticate.
- Reject duplicate emails case-insensitively.
- Do not create a session until registration succeeds.

**Business rules and edge cases**

- Email is required and must be unique.
- Password must be at least 8 characters and match confirmation.
- Name is required, 1–100 characters after trim.
- Registration does not create a default group.

**Acceptance criteria**

- Given valid unique details, an account is created and the user can log in.
- Given a duplicate email, the API returns a validation error and creates no user.
- Passwords are stored hashed, never returned by the API.

**Tests**

- Positive: valid registration succeeds.
- Negative: duplicate email, mismatched passwords, invalid email.
- Boundary: password length 7 fails, 8 succeeds; name length 100 succeeds, 101 fails.

### US-01.02 Login

**Story:** As a registered user, I want to log in securely, so that I can access my financial information.

**Priority:** P0  
**Dependencies:** US-01.01

**Functional requirements**

- Authenticate with email and password.
- Establish a secure SPA session.
- Return the authenticated profile without password fields.

**Business rules and edge cases**

- Invalid credentials return a generic authentication error.
- Repeated failures may be rate-limited.
- A logged-in user visiting login is sent to the app home.

**Acceptance criteria**

- Valid credentials create a session and allow access to protected endpoints.
- Invalid credentials create no session.
- Protected financial endpoints reject anonymous requests.

**Tests**

- Positive: valid login.
- Negative: wrong password, unknown email, empty fields.
- Boundary: email case differences still match the stored account.

### US-01.03 Logout

**Story:** As a logged-in user, I want to log out, so that another person cannot use my session.

**Priority:** P0  
**Dependencies:** US-01.02

**Functional requirements**

- Invalidate the current session.
- Subsequent protected requests fail until login.

**Acceptance criteria**

- After logout, `/api/v1` financial endpoints return unauthorized.

**Tests**

- Positive: logout then access denied.
- Negative: logout without a session is handled safely.
- Boundary: logout on one browser does not need to define multi-device logout in MVP.

### US-01.04 Password reset

**Story:** As a registered user, I want to reset my password, so that I can recover access.

**Priority:** P0  
**Dependencies:** US-01.01

**Functional requirements**

- Request a reset for an email address.
- Complete reset with a valid token and new password.
- Do not reveal whether an email exists.

**Business rules and edge cases**

- Reset tokens expire.
- Successful reset invalidates the token.
- MVP may log the reset link because outbound email is not yet a confirmed channel. This is an implementation support path, not a customer notification channel.

**Acceptance criteria**

- A valid token updates the password and allows login with the new password.
- An expired or reused token fails.
- Unknown emails receive the same acknowledgement as known emails.

**Tests**

- Positive: request and complete reset.
- Negative: expired token, reused token, weak new password.
- Boundary: token used at exact expiry fails.

### US-01.05 View and update profile

**Story:** As a registered user, I want to manage my profile, so that my name stays accurate in groups.

**Priority:** P0  
**Dependencies:** US-01.02

**Functional requirements**

- View own name and email.
- Update name.
- Change password with current password confirmation.
- Email change is out of MVP unless later approved.

**Acceptance criteria**

- Updated name appears on subsequent group views.
- Wrong current password blocks password change.

**Tests**

- Positive: update name; change password.
- Negative: unauthenticated access; wrong current password.
- Boundary: name trimmed to empty is rejected.

---

## 8. EPIC-02 Group management

### US-02.01 Create group

**Story:** As a registered user, I want to create an expense group, so that I can track shared spending with others.

**Priority:** P0  
**Dependencies:** US-01.02

**Functional requirements**

- Create a group with name, optional purpose, and optional description.
- Creator becomes group admin and first member.
- Purpose examples: trip, rent, food, family, other.

**Business rules and edge cases**

- Name is required, 1–80 characters.
- A user may belong to multiple groups.
- New group balances are all zero.

**Acceptance criteria**

- Creator can open the group immediately.
- Non-members cannot open it.

**Tests**

- Positive: create “Goa Trip”.
- Negative: empty name; unauthenticated create.
- Boundary: 80-character name succeeds; 81 fails.

### US-02.02 List my groups

**Story:** As a registered user, I want to see my groups, so that I can open the right shared ledger.

**Priority:** P0  
**Dependencies:** US-02.01

**Functional requirements**

- List groups where the user is an active member.
- Show name, purpose, member count, and the user’s net balance in that group.

**Acceptance criteria**

- Archived groups are hidden from the default list.
- Groups the user does not belong to never appear.

**Tests**

- Positive: member sees own groups.
- Negative: non-member does not see a private group.
- Boundary: user with zero groups sees an empty state.

### US-02.03 View group details

**Story:** As a group member, I want to view group details, so that I can see members, expenses, and balances.

**Priority:** P0  
**Dependencies:** US-02.01

**Functional requirements**

- Show group metadata, members, guests, current balances, and recent expenses.

**Acceptance criteria**

- Members see the group.
- Non-members receive not found or forbidden, with no financial payload.

**Tests**

- Positive: member view.
- Negative: outsider view.
- Boundary: group with only the creator.

### US-02.04 Update group settings

**Story:** As a group admin, I want to update group settings, so that the group stays correctly named and described.

**Priority:** P1  
**Dependencies:** US-02.03

**Functional requirements**

- Admin can update name, purpose, and description.
- Members cannot.

**Acceptance criteria**

- Successful update writes activity history.

**Tests**

- Positive: admin update.
- Negative: member update rejected.
- Boundary: rename to current name is allowed and still audited.

### US-02.05 Add registered member

**Story:** As a group admin, I want to add a registered user, so that they can participate in the group ledger.

**Priority:** P0  
**Dependencies:** US-02.03, US-01.01

**Functional requirements**

- Admin adds an existing user by email.
- Added user becomes a group member, not an admin.
- If no account exists, the request fails and suggests adding a guest.

**Business rules and edge cases**

- Cannot add the same user twice.
- Cannot add a user as both member and guest.

**Acceptance criteria**

- Added member can view the group after login.
- Activity history records “member added”.

**Tests**

- Positive: add existing user.
- Negative: unknown email; duplicate member; member tries to add.
- Boundary: add the admin’s own email is rejected as already a member.

### US-02.06 Remove member

**Story:** As a group admin, I want to remove a member, so that people who left the group no longer participate.

**Priority:** P0  
**Dependencies:** US-02.05

**Functional requirements**

- Admin can remove a member or guest.
- A member may leave voluntarily.

**Business rules and edge cases**

- Removal is blocked while the participant’s group net balance is not zero.
- The last remaining admin cannot leave or be removed until another admin exists.
- Historical expenses keep the removed participant’s name for audit.

**Acceptance criteria**

- Zero-balance member can be removed and immediately loses access.
- Non-zero balance removal is rejected with a clear error.

**Tests**

- Positive: remove settled member.
- Negative: remove member who still owes money.
- Boundary: last admin leave attempt fails.

### US-02.07 Assign group admin

**Story:** As a group admin, I want to assign admin permissions, so that group management can be shared.

**Priority:** P1  
**Dependencies:** US-02.05

**Functional requirements**

- Admin can promote a registered member to admin.
- Admin can demote another admin if at least one admin remains.
- Guests cannot become admins.

**Acceptance criteria**

- Promoted member can add members.
- Demoted admin loses management actions.

**Tests**

- Positive: promote member.
- Negative: promote guest; demote last admin.
- Boundary: group with two admins can demote one.

### US-02.08 Archive group

**Story:** As a group admin, I want to archive a group, so that inactive groups leave the active list without destroying history.

**Priority:** P1  
**Dependencies:** US-02.03

**Functional requirements**

- Admin can archive a group.
- Archived groups are read-only.
- Archive is blocked while any participant net balance is non-zero.

**Acceptance criteria**

- Settled group can be archived and no longer accepts expenses or settlements.

**Tests**

- Positive: archive settled group.
- Negative: archive with outstanding balances; member archive.
- Boundary: archive empty new group succeeds.

---

## 9. EPIC-03 Guest participants

### US-03.01 Add guest participant

**Story:** As a group admin, I want to add a guest participant, so that I can track expenses for people who have not registered.

**Priority:** P0  
**Dependencies:** US-02.03

**Functional requirements**

- Admin adds a guest with display name and optional note.
- Guest can be selected as payer or participant.
- Guest cannot log in.

**Business rules and edge cases**

- Guest name is required, 1–80 characters.
- Guest names need not be globally unique.
- A guest belongs to exactly one group.
- Linking a guest to a registered account is out of MVP.

**Acceptance criteria**

- A group of five can contain two registered users and three guests.
- Guests appear in split selection and balances.

**Tests**

- Positive: add guest “Riya”.
- Negative: member adds guest; empty name.
- Boundary: 80-character guest name succeeds.

### US-03.02 Include guest in expenses and balances

**Story:** As a group member, I want guest participants to be included in expenses, so that unregistered friends are part of the ledger.

**Priority:** P0  
**Dependencies:** US-03.01, US-04.01

**Functional requirements**

- Guests can be payers and/or participants.
- Guest balances are calculated with the same rules as registered members.

**Acceptance criteria**

- If a guest paid ₹1,000 for two people equally, the other participant owes the guest ₹500.

**Tests**

- Positive: guest payer, registered participant.
- Negative: guest from another group cannot be selected.
- Boundary: expense whose only participant is a guest, paid by a registered member.

### US-03.03 Remove guest

**Story:** As a group admin, I want to remove a guest, so that inactive unregistered participants leave the group.

**Priority:** P1  
**Dependencies:** US-03.01, US-06.01

**Functional requirements**

- Same zero-balance rule as member removal.
- Historical records retain the guest identity.

**Acceptance criteria**

- Settled guest can be removed.
- Guest with outstanding balance cannot be removed.

**Tests**

- Positive: remove settled guest.
- Negative: remove guest who is owed money.
- Boundary: remove guest never used in an expense.

---

## 10. EPIC-04 Expense management

### US-04.01 Create shared expense

**Story:** As a group member, I want to add an expense, so that the group can record who paid and who participated.

**Priority:** P0  
**Dependencies:** US-02.03, US-05.01

**Functional requirements**

- Capture description, amount, category, date, payer, participants, split method, and optional notes.
- Categories in MVP: Food, Travel, Rent, Utilities, Entertainment, Shopping, Other.
- On save, calculate shares, persist the expense, update projections, write activity history, and notify group members.

**Business rules and edge cases**

- Amount entered in rupees with up to 2 decimals; stored as paise.
- Date cannot be empty. Future dates are allowed.
- Payer and participants must belong to the group and be active.
- At least one participant is required.
- Shares must equal total.
- Create requests require an idempotency key.

**Acceptance criteria**

- A valid expense appears in group history and updates balances.
- Invalid splits are rejected and write nothing.

**Tests**

- Positive: create equal-split dinner.
- Negative: zero amount; outsider payer; no participants; unauthorized user.
- Boundary: amount ₹0.01; amount with 3 decimal places rejected.

### US-04.02 View expense details

**Story:** As a group member, I want to view an expense, so that I can see the split and notes.

**Priority:** P0  
**Dependencies:** US-04.01

**Functional requirements**

- Show all stored fields, calculated shares, creator, and timestamps.

**Acceptance criteria**

- Members can view.
- Non-members cannot.

**Tests**

- Positive: member opens expense.
- Negative: outsider request.
- Boundary: expense with notes empty still renders.

### US-04.03 Edit expense

**Story:** As an expense creator or group admin, I want to edit an expense, so that mistakes can be corrected.

**Priority:** P0  
**Dependencies:** US-04.01, US-06.01

**Functional requirements**

- Editable fields: description, amount, category, date, payer, participants, split method, split inputs, notes.
- Recalculate shares and rebuild affected projections in one transaction.
- Write activity history with before/after summary.

**Business rules and edge cases**

- Members cannot edit another person’s expense.
- Soft-deleted expenses cannot be edited.
- Archived groups cannot be edited.
- Edit uses the same validation as create.

**Acceptance criteria**

- After amount changes from ₹4,000 to ₹2,000 on an equal split of 4, each share becomes ₹500 and balances update.

**Tests**

- Positive: creator edits amount.
- Negative: other member edits; invalid new split.
- Boundary: edit that removes a participant who already settled against the old share still recomputes from remaining canonical records.

### US-04.04 Delete expense

**Story:** As an expense creator or group admin, I want to delete an expense, so that incorrect records stop affecting balances.

**Priority:** P0  
**Dependencies:** US-04.01, US-06.01

**Functional requirements**

- Soft-delete the expense.
- Reverse its projection impact.
- Keep the record visible in activity history as deleted.

**Acceptance criteria**

- Deleted expense no longer appears in the default expense list.
- Balances match the state without that expense.

**Tests**

- Positive: creator deletes own expense.
- Negative: other member deletes; delete already deleted expense.
- Boundary: delete the only expense in a group returns all nets to settlement-only balances.

### US-04.05 List group expenses

**Story:** As a group member, I want to view group expense history, so that I can review what was spent.

**Priority:** P0  
**Dependencies:** US-04.01

**Functional requirements**

- Paginated list ordered by expense date descending, then created time descending.
- Show description, amount, payer, date, category, and current user’s share.

**Acceptance criteria**

- Soft-deleted expenses are excluded from the default list.

**Tests**

- Positive: member sees expenses.
- Negative: non-member list request.
- Boundary: empty group shows empty state.

---

## 11. EPIC-05 Expense splitting

### US-05.01 Equal split

**Story:** As a group member, I want to split an expense equally, so that shared costs are divided fairly among participants.

**Priority:** P0  
**Dependencies:** US-04.01 is co-dependent; split engine must exist before expense create is complete

**Functional requirements**

- Divide total paise using the equal-split algorithm in section 5.1.
- Allow excluding non-participants.

**Acceptance criteria**

- ₹4,000 among 4 participants yields ₹1,000 each.
- ₹100 among 3 participants yields 3334, 3333, 3333 paise.

**Tests**

- Positive: even division; remainder division.
- Negative: zero participants.
- Boundary: 1 participant receives the full amount; 2 participants and 1 paisa remainder.

### US-05.02 Exact amount split

**Story:** As a group member, I want to assign exact amounts, so that unequal consumption can be recorded precisely.

**Priority:** P0  
**Dependencies:** US-05.01

**Functional requirements**

- Accept per-participant paise amounts.
- Reject if the sum differs from the total.

**Acceptance criteria**

- ₹1,000 split as ₹700 and ₹300 is accepted.
- ₹1,000 split as ₹700 and ₹299 is rejected.

**Tests**

- Positive: exact match.
- Negative: under-allocation; over-allocation; negative amount.
- Boundary: one participant assigned the full total and another assigned 0.

### US-05.03 Percentage split

**Story:** As a group member, I want to split by percentage, so that agreed ratios can be applied.

**Priority:** P0  
**Dependencies:** US-05.01

**Functional requirements**

- Accept percentages totaling 100.00.
- Convert to paise with largest-remainder allocation.

**Acceptance criteria**

- 50/50 of ₹100.01 yields 5001 and 5000 paise, or the documented tie-break equivalent that still sums to 10001.

**Tests**

- Positive: 25/25/50.
- Negative: total 99.99 or 100.01.
- Boundary: 33.33/33.33/33.34; one participant at 100.00.

### US-05.04 Share-based split

**Story:** As a group member, I want to split by shares, so that weights such as 2:1:1 can be used.

**Priority:** P0  
**Dependencies:** US-05.01

**Functional requirements**

- Accept positive integer weights.
- Allocate paise with largest-remainder.

**Acceptance criteria**

- ₹1,000 with shares 2:1:1 yields ₹500, ₹250, ₹250.

**Tests**

- Positive: 2:1:1.
- Negative: zero or negative weight; missing weight.
- Boundary: weights 1:1:1 matches equal split, including remainder handling.

---

## 12. EPIC-06 Balances

### US-06.01 Calculate group balances

**Story:** As a group member, I want balances calculated automatically, so that I do not have to compute who owes whom.

**Priority:** P0  
**Dependencies:** US-04.01, US-08.01

**Functional requirements**

- Maintain per-participant net balance projections for each group.
- Recalculate after expense create, edit, delete, settlement create, and settlement delete.
- Show who owes, who should receive, and each participant’s net.

**Business rules and edge cases**

- Use projections, not on-the-fly floating point sums.
- Group net sum is always 0.
- Guests are included.

**Acceptance criteria**

- After A pays ₹900 for A/B/C equally, A is +₹600 and B and C are −₹300 each.

**Tests**

- Positive: single expense updates three balances.
- Negative: failed expense write leaves balances unchanged.
- Boundary: expense paid by a non-participant; payer net equals total minus own share, or total if not participating.

### US-06.02 View individual and group balances

**Story:** As a group member, I want to view individual and overall group balances, so that outstanding amounts are transparent.

**Priority:** P0  
**Dependencies:** US-06.01

**Functional requirements**

- Show each participant’s net.
- Show current user’s payable and receivable totals in the group.
- Show pairwise amounts where useful: who owes the current user, and whom the current user owes.

**Acceptance criteria**

- Displayed totals equal projection values.
- Users cannot view balances for groups they do not belong to.

**Tests**

- Positive: member sees nets.
- Negative: outsider denied.
- Boundary: fully settled group shows all zeros.

### US-06.03 Recalculate after changes

**Story:** As a group member, I want balances to update after expense or settlement changes, so that the ledger stays accurate.

**Priority:** P0  
**Dependencies:** US-04.03, US-04.04, US-08.02

**Functional requirements**

- Any financial mutation updates projections before the API returns success.

**Acceptance criteria**

- After deleting the only expense, all nets return to zero if no settlements exist.

**Tests**

- Positive: edit then balances match new shares.
- Negative: concurrent conflicting edits do not produce a non-zero group sum.
- Boundary: edit expense date only leaves balances unchanged.

---

## 13. EPIC-07 Debt simplification

### US-07.01 Suggest simplified settlements

**Story:** As a group member, I want the platform to suggest fewer repayments, so that the group can settle with less effort.

**Priority:** P0  
**Dependencies:** US-06.01

**Functional requirements**

- Compute suggested payments from current net balances.
- Use a deterministic greedy algorithm:
  1. Separate debtors and creditors.
  2. Sort debtors by amount owed descending, then participant ID.
  3. Sort creditors by amount receivable descending, then participant ID.
  4. Match the largest debtor to the largest creditor for `min(owed, receivable)`.
  5. Repeat until all nets are zero.
- Suggestions do not change canonical balances.

**Business rules and edge cases**

- Example: A owes B ₹500 and B owes C ₹500. Nets: A −500, B 0, C +500. Suggestion: A pays C ₹500.
- Suggestions are per group.
- If the group is settled, the suggestion list is empty.
- Recording a suggested payment is done through settlement stories, not by accepting a suggestion automatically.

**Acceptance criteria**

- Suggested payments, if all recorded, bring every net to zero.
- Sum of suggested amounts equals total receivables.

**Tests**

- Positive: three-person chain simplifies to one payment.
- Negative: suggestions never invent money or change nets by themselves.
- Boundary: two-person group suggestion equals the pairwise debt; already-settled group returns no suggestions.

---

## 14. EPIC-08 Settlements

### US-08.01 Record full settlement

**Story:** As a group member, I want to record a repayment, so that paid-back amounts update outstanding balances.

**Priority:** P0  
**Dependencies:** US-06.01

**Functional requirements**

- Record payer, receiver, amount, date, and optional note.
- Update projections, activity history, and notifications.
- Require an idempotency key.

**Business rules and edge cases**

- Payer and receiver must be distinct active group participants, including guests.
- Amount must satisfy WA-25.
- MVP records the settlement immediately; no second-party confirmation.
- A member may record a settlement only if they are admin, payer, or receiver. If the payer or receiver is a guest, an admin or the registered counterparty may record it.
- No real money moves through the platform.

**Acceptance criteria**

- If B owes A ₹500 and B pays A ₹500, both nets become zero if no other debts exist.

**Tests**

- Positive: full settlement of outstanding amount.
- Negative: same payer and receiver; amount above allowed max; outsider records settlement.
- Boundary: settle exactly the remaining owed amount.

### US-08.02 Record partial settlement

**Story:** As a group member, I want to record a partial repayment, so that incomplete paybacks are tracked.

**Priority:** P0  
**Dependencies:** US-08.01

**Functional requirements**

- Same validation as full settlement, with amount less than the maximum allowed.

**Acceptance criteria**

- If B owes A ₹500 and records ₹200, B still owes ₹300 in net terms, subject to other group activity.

**Tests**

- Positive: partial settlement.
- Negative: zero or negative amount.
- Boundary: ₹0.01 partial settlement.

### US-08.03 View settlement history

**Story:** As a group member, I want to view settlement history, so that repayments remain transparent.

**Priority:** P0  
**Dependencies:** US-08.01

**Functional requirements**

- List settlements with payer, receiver, amount, date, recorder, and note.
- Soft-deleted settlements are hidden from the default list and remain in activity history.

**Acceptance criteria**

- Members can see all group settlements.

**Tests**

- Positive: history lists recorded settlements.
- Negative: non-member access denied.
- Boundary: empty history state.

### US-08.04 Delete settlement

**Story:** As a group admin or the user who recorded a settlement, I want to delete an incorrect settlement, so that balances can be corrected.

**Priority:** P1  
**Dependencies:** US-08.01, US-06.01

**Functional requirements**

- Soft-delete and reverse the projection impact.

**Acceptance criteria**

- After deleting a ₹500 settlement, nets return to the pre-settlement values.

**Tests**

- Positive: recorder deletes settlement.
- Negative: unrelated member deletes.
- Boundary: delete then recreate the same settlement with a new idempotency key.

---

## 15. EPIC-09 Dashboard, search, and history

### US-09.01 Basic dashboard

**Story:** As a registered user, I want a dashboard of shared finances, so that I can see what I owe and what I should receive.

**Priority:** P1  
**Dependencies:** US-06.02, US-08.03

**Functional requirements**

MVP dashboard shows:

- Total amount the user owes across groups
- Total amount receivable across groups
- Net outstanding balance
- Recent group expenses and settlements
- Group summaries with the user’s net in each group
- Pending suggested settlements

Out of MVP dashboard: personal spending, monthly trends, category analytics.

**Acceptance criteria**

- Totals equal the sum of the user’s group projections.
- Empty account shows zeros and a create-group prompt.

**Tests**

- Positive: user in two groups sees combined totals.
- Negative: unauthenticated dashboard denied.
- Boundary: all groups settled shows zeros.

### US-09.02 Search and filter expenses

**Story:** As a group member, I want to search and filter expenses, so that I can find a specific bill quickly.

**Priority:** P1  
**Dependencies:** US-04.05

**Functional requirements**

- Search by description text.
- Filter by category, payer, participant, date range, and split method.

**Acceptance criteria**

- Combined filters return only matching non-deleted expenses in that group.

**Tests**

- Positive: filter Food in March.
- Negative: search another group’s expenses.
- Boundary: date range start equals end returns that day’s expenses.

### US-09.03 View expense history

**Story:** As a group member, I want expense history, so that I can review past shared spending.

**Priority:** P1  
**Dependencies:** US-04.05

**Functional requirements**

- History is the group expense list plus detail view.
- Deleted expenses are available through activity history, not the default list.

**Acceptance criteria**

- History remains available after new expenses are added.

**Tests**

- Positive: paginate history.
- Negative: unauthorized history access.
- Boundary: page size at maximum allowed value.

---

## 16. EPIC-10 Notifications

### US-10.01 In-app notifications

**Story:** As a group member, I want in-app notifications, so that I know when group money activity happens.

**Priority:** P1  
**Dependencies:** US-04.01, US-08.01, US-02.05

**Functional requirements**

Notify registered group members, excluding the actor, for:

- Expense created, updated, deleted
- Member or guest added or removed
- Settlement recorded or deleted
- Group settings changed

Guests receive nothing.

**Acceptance criteria**

- A member sees an unread notification after another member adds an expense.
- The actor does not receive a self-notification.

**Tests**

- Positive: expense create notifies other members.
- Negative: guest is not a notification recipient; outsider cannot read another user’s notifications.
- Boundary: group with only the actor produces no member notifications.

### US-10.02 Mark notifications read

**Story:** As a registered user, I want to mark notifications read, so that I can track what I have already seen.

**Priority:** P1  
**Dependencies:** US-10.01

**Functional requirements**

- Mark one or all as read.
- Unread count is visible in the app shell.

**Acceptance criteria**

- Reading a notification decreases the unread count.

**Tests**

- Positive: mark one read; mark all read.
- Negative: mark another user’s notification.
- Boundary: mark-all when unread count is already zero.

### US-10.03 Notification preferences

**Story:** As a registered user, I want to manage notification preferences, so that I can reduce noise.

**Priority:** P2  
**Dependencies:** US-10.01

**Functional requirements**

- MVP default: all in-app notifications enabled.
- Preference center is deferred unless pulled into MVP later.

**Acceptance criteria**

- Until preferences ship, users still receive the MVP in-app events.

**Tests**

- Positive: default delivery works.
- Negative: N/A until preference UI exists.
- Boundary: N/A.

---

## 17. EPIC-11 Activity history

### US-11.01 Record activity

**Story:** As a group member, I want important actions recorded, so that balance changes can be explained later.

**Priority:** P1  
**Dependencies:** US-02.01

**Functional requirements**

Record actor, action, timestamp, group, and a human-readable summary for:

- Group created, updated, archived
- Member or guest added or removed
- Admin granted or revoked
- Expense created, updated, deleted
- Settlement created, deleted

**Acceptance criteria**

- Every successful financial mutation writes one activity event in the same transaction.

**Tests**

- Positive: expense create writes activity.
- Negative: failed expense create writes no activity.
- Boundary: expense edit writes both old and new amounts in the summary.

### US-11.02 View activity history

**Story:** As a group member, I want to view activity history, so that I can understand how balances were calculated.

**Priority:** P1  
**Dependencies:** US-11.01

**Functional requirements**

- Paginated newest-first group activity feed.
- Members only.

**Acceptance criteria**

- A deleted expense remains explainable through the activity feed.

**Tests**

- Positive: member views feed.
- Negative: non-member denied.
- Boundary: newly created group shows the creation event.

---

## 18. Cross-cutting MVP stories

### US-12.01 Authorization enforcement

**Story:** As a registered user, I want unauthorized group access blocked, so that my financial data stays private.

**Priority:** P0  
**Dependencies:** US-01.02, US-02.03

**Functional requirements**

- Every group, expense, balance, settlement, notification, and activity endpoint checks membership and role.

**Acceptance criteria**

- Direct object access by ID fails for non-members.

**Tests**

- Positive: member access succeeds.
- Negative: IDOR attempt by another user.
- Boundary: removed member immediately loses access.

### US-12.02 Responsive web UI

**Story:** As a user, I want the app to work on desktop and mobile browsers, so that I can record expenses wherever I am.

**Priority:** P1  
**Dependencies:** US-01.02

**Functional requirements**

- Core flows work at desktop and 390px-wide mobile viewports: login, groups, add expense, balances, settlements.

**Acceptance criteria**

- No core action requires a desktop-only control.

**Tests**

- Positive: create expense on mobile viewport.
- Negative: N/A.
- Boundary: 390px and 1280px layouts remain usable.

### US-12.03 Idempotent financial writes

**Story:** As a group member, I want duplicate submits prevented, so that a double tap does not create two expenses or settlements.

**Priority:** P0  
**Dependencies:** US-04.01, US-08.01

**Functional requirements**

- Expense create and settlement create require an idempotency key unique to the user.
- Replay returns the original resource.

**Acceptance criteria**

- Two identical create requests with the same key produce one ledger entry.

**Tests**

- Positive: replay returns original expense.
- Negative: missing key rejected.
- Boundary: same key with a different payload is rejected as conflict.

---

## 19. Later-phase backlog summary

These are not MVP implementation stories. They are parked so scope stays explicit.

### EPIC-12 Phase 2 — P2

- Personal expense CRUD, categories, monthly summaries
- Budgets and budget alerts
- Advanced dashboard with trends and category analysis
- Receipt upload
- Recurring expenses
- AI categorization and insights
- Email or other reminder channels
- CSV/PDF export

### EPIC-13 Phase 3 — P2

- Natural-language expense draft with mandatory user confirmation
- Receipt OCR extraction
- Duplicate expense detection
- Unusual spending alerts
- Item-level split
- Advanced settlement recommendations

### EPIC-14 Phase 4 — P2

- Payment gateway and UPI recording against settlements
- Bank transaction import with consent
- Native apps
- Multi-currency
- Guest-to-registered-account linking through a verified process
- Premium plans

---

## 20. Dependency order

Recommended implementation sequence:

1. US-01.01 to US-01.05 Authentication and profile
2. US-02.01 to US-02.03 Group create, list, view
3. US-02.05, US-03.01 Membership and guests
4. US-05.01 to US-05.04 Split engine
5. US-04.01 to US-04.05 Expenses
6. US-06.01 to US-06.03 Balances
7. US-08.01 to US-08.03 Settlements
8. US-07.01 Debt simplification
9. US-12.01 and US-12.03 Authorization and idempotency, applied throughout
10. US-02.04, US-02.06 to US-02.08 Remaining group admin flows
11. US-09.01 to US-09.03 Dashboard and search
12. US-10.01, US-10.02 Notifications
13. US-11.01, US-11.02 Activity history
14. US-12.02 Responsive verification

Hard dependencies:

- Expenses cannot ship without groups, participants, and the split engine.
- Balances cannot ship without expenses.
- Settlements cannot ship without balances.
- Simplification cannot ship without net balances.
- Dashboard cannot ship without balances and settlements.
- Notifications and activity history depend on the underlying mutations.

---

## 21. MVP acceptance roll-up

The MVP is acceptable when:

- Users can register, log in, reset password, and manage profile.
- Users can create groups and add registered members or guests.
- Guests can be included as payers or participants without accounts.
- Members can create, edit, delete, search, and review shared expenses.
- Equal, exact, percentage, and share splits always allocate the exact total in paise.
- Balances remain correct after create, edit, delete, and settlement.
- Full and partial settlements update nets and history.
- Debt simplification suggestions preserve group nets.
- Users can see dashboard totals, expense history, activity history, and in-app notifications.
- Non-members cannot access group financial data.
- Core flows work on desktop and mobile browsers.
- Automated tests cover the positive, negative, and boundary cases in this backlog.

---

## 22. Unresolved requirements

These items still need a product decision. Until then, section 3 assumptions apply.

1. Confirm or replace WA-01 through WA-25.
2. Should multiple payers be allowed on one expense?
3. Should email verification be required before group creation?
4. Should registered-user invitations send email in MVP?
5. Should members be allowed to add expenses only, or also add guests?
6. Should settlement deletion remain available after later settlements exist?
7. What is the maximum expense amount?
8. What is the pagination size for expenses, settlements, and activity?
9. Should archived groups be restorable?
10. Should a user be able to change email in MVP?
11. Confirm that custom split is exact-amount split for MVP.
12. Confirm that receipt attach is Phase 2 despite PRD 6.4.
13. Confirm INR-only and `Asia/Kolkata` expense dates.
14. Confirm that Platform Admin is out of MVP.
15. Confirm PRD customer approval, since the PRD approval block is still blank.

---

## 23. Traceability

| PRD section | Backlog coverage |
|---|---|
| 6.1 Authentication | EPIC-01 |
| 6.2 Groups | EPIC-02 |
| 6.3 Guests | EPIC-03 |
| 6.4 Expenses | EPIC-04, receipts deferred |
| 6.5 Splitting | EPIC-05, custom mapped to exact |
| 6.6 Balances | EPIC-06 |
| 6.7 Debt simplification | EPIC-07 |
| 6.8 Settlements | EPIC-08 |
| 6.9 Personal expenses | EPIC-12 |
| 6.10 Dashboard | US-09.01 basic only |
| 6.11 AI assistant | EPIC-13 |
| 6.12 Receipts | EPIC-12 / EPIC-13 |
| 6.13 Notifications | EPIC-10, in-app only |
| 6.14 Activity history | EPIC-11 |
| Phase 1 roadmap | EPIC-01 through EPIC-11 and US-12.* |
| Open decisions | Sections 1, 3, and 22 |
