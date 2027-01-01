# KTR Esports — UX Audit, Product Workflow & Rebuild Blueprint

**Repository:** `Parthiv-Binish/KTR-Esports`  
**Status:** Authoritative UX and workflow blueprint  
**Date:** 2027-01-02  
**Applies to:** Public website, player portal, admin operations, booking, tournaments, results and notifications

> This document supersedes ad-hoc page construction and UI assumptions. The product specification remains the source for business rules; this document defines how those rules must become a coherent website and operational experience. If code conflicts with either document, document the discrepancy and correct the implementation—do not silently invent behavior.

---

## 1. Product reset: what KTR Esports is

KTR Esports is the esports platform for Kanthari Gaming, centered on Free Fire community competitions and custom-room operations.

It is **not** a generic admin dashboard with a booking form attached. It is a public-facing esports destination with a separate, protected operations workspace.

### Three connected experiences

| Experience | Primary audience | Primary purpose |
|---|---|---|
| Public esports website | Visitors, players, fans | Discover competitions, follow live activity, inspect schedules, results and rankings |
| Player portal | Signed-in players | Register, book, track personal activity and manage profile/team |
| Admin operations | Admins and moderators | Run competitions, review requests, operate matches and publish verified results |

The public site must feel like an esports brand. The player portal should be fast and task-oriented. The admin area should be operationally dense but clear. Do not force all three audiences into the same dashboard layout.

### Product pillars

1. **Competitive esports:** tournaments, registrations, rounds/lobbies, match operations, kill records, scoring, standings and champions.
2. **Custom-room bookings:** Free and Super Chat-supported requests, both manually reviewed and operated by admins.
3. **Community identity:** player profiles, teams, match history, announcements and leaderboards.

Tournaments and esports must be first-class navigation destinations, not hidden inside bookings.

---

## 2. Audit findings and mandatory corrections

The following are product-level failure modes this rebuild must prevent. Verify each against the current implementation before marking it as an observed code defect.

| Risk / incorrect behavior | Correct rule |
|---|---|
| Website feels like a generic dashboard | Public landing page is an editorial esports homepage with events, live matches, standings and community identity |
| Booking and tournament operations are mixed | Separate modules with shared player identity and match data only where appropriate |
| Approval is treated as match status | Review decision and operational match state are separate fields and separate UI sections |
| One status field represents everything | Model booking review, match operation, result verification and publication independently |
| Result is inferred from status | Completing a match does not automatically mean BOOYAH; an explicit result record is required |
| Result update overwrites old result | Corrections create a versioned audit event with actor, reason and before/after values |
| Player can see room credentials too early | Credentials remain hidden until authorized admin publication and permitted audience checks |
| Super Chat automatically approves a request | Super Chat is evidence/context for human review, never an automatic approval |
| Kill count directly changes approval or result | Kill data is evidence for admin review or official tournament scoring; it does not auto-approve a booking |
| Popups are used for whole workflows | Use dedicated pages/drawers for complex tasks; dialogs only for short decisions or confirmations |
| Every page is visible to everyone | Navigation and route access are role-aware; server authorization remains mandatory |
| UI shows fake examples as real records | No mock/hardcoded production data; use explicit empty states when the database has no records |
| A toast is treated as proof of persistence | Show success only after server/database confirmation |
| Changing a tournament score silently changes standings | Recalculate from authoritative match records and versioned scoring rules; retain correction history |

### Audit checklist for existing code

Before replacing components, inspect and record:
- Every route and its intended audience.
- Every navigation item and its access policy.
- Every form field and its database destination.
- Every button and the server action/API it invokes.
- Every dialog, drawer, menu and confirmation.
- Every status field and allowed transition.
- Every result update path and its audit behavior.
- Every data query, ownership filter and role check.
- Every empty/loading/error state.
- Every hardcoded fixture, placeholder, fake metric or local-only state.
- Mobile navigation and responsive behavior.
- Keyboard access, focus handling and contrast.

A visible control without a real, permission-checked action is not an implemented feature.

---

## 3. Information architecture and complete page inventory

### A. Public website — no login required

| Route | Page | Required content / actions |
|---|---|---|
| `/` | Home | Brand hero, featured tournament, live/upcoming matches, latest results, leaderboard preview, announcements and clear calls to action |
| `/tournaments` | Tournament hub | Upcoming, registration open, live and completed filters; cards with mode, format, date and status |
| `/tournaments/[slug]` | Tournament detail | Overview, rules, eligibility, registration window, slots, schedule, participants, matches, standings and published results |
| `/matches` | Match center | Public upcoming/live/recently completed matches; filters by tournament, mode and date |
| `/matches/[id]` | Match detail | Participants, match state, published room details if intended, verified result and match statistics |
| `/leaderboards` | Leaderboards | Tournament/team/player rankings, kills, MVP and filters; provisional/final distinction |
| `/players` | Player directory | Searchable public player profiles, subject to privacy settings |
| `/players/[handle]` | Player profile | IGN, avatar, team, published stats, tournament history and public achievements |
| `/teams` | Team directory | Public teams and roster summaries |
| `/teams/[slug]` | Team profile | Logo, roster, captain, tournament history and achievements |
| `/news` | News / announcements | Published platform and tournament updates |
| `/news/[slug]` | Announcement detail | Full post, media and related event |
| `/about` | About | Kanthari Gaming / KTR Esports identity and platform information |
| `/rules` | Rules | Community, booking and competition rules |
| `/login` | Sign in | Authentication |
| `/register` | Create account | Account creation and required consent |

Public pages must be useful without an account. Do not show private booking details, unpublished results, internal notes, admin controls or protected room credentials.

### B. Signed-in player portal

| Route | Page | Required content / actions |
|---|---|---|
| `/account` | Player overview | Next match, pending booking, registration state, recent results and actionable alerts |
| `/account/profile` | Edit profile | IGN, Free Fire UID, avatar and permitted profile details |
| `/account/book` | Book a custom match | Format, Free/Super Chat type, availability/context and submission |
| `/account/bookings` | My bookings | Separate pending review, approved/upcoming, in-progress, completed, rejected and cancelled views |
| `/account/bookings/[id]` | Booking detail | Timeline, decision, schedule, player-visible notes, room details when published and result |
| `/account/tournaments` | My tournaments | Registrations, waitlist, check-in and participation history |
| `/account/teams` | My teams | Team creation/management and invitations, if enabled |
| `/account/teams/[id]` | Team workspace | Roster, invites and tournament roster state |
| `/account/statistics` | My statistics | Verified match records, kills, wins, placements and tournament history |
| `/account/notifications` | Notifications | Read/unread updates and deep links to affected records |
| `/account/settings` | Account settings | Security, privacy and notification preferences |

Do not expose a page merely because its URL exists. Require authentication and ownership/role checks on the server.

### C. Admin operations center

Use a distinct admin shell and route namespace. The admin area may have a dashboard, but it is an operations console—not the public website.

| Route | Page | Required content / actions |
|---|---|---|
| `/admin` | Operations overview | Pending reviews, today's matches, live matches, results awaiting verification, tournament alerts and recent activity |
| `/admin/bookings` | Booking queue | Search, filters, review state and operational state |
| `/admin/bookings/[id]` | Booking review / detail | Player context, Free/Super Chat evidence, kill history where available, decision, internal notes and timeline |
| `/admin/matches` | Match operations | Upcoming, in-progress, completed and cancelled match lists |
| `/admin/matches/[id]` | Match control room | Schedule, participants, room credentials, live state, result entry, verification and publication |
| `/admin/tournaments` | Tournament manager | Draft, registration, live, completed and archived competitions |
| `/admin/tournaments/new` | Create tournament | Guided configuration with validation and draft save |
| `/admin/tournaments/[id]` | Tournament workspace | Overview, settings, registrations, rounds, matches, scoring, standings and audit |
| `/admin/tournaments/[id]/registrations` | Registration desk | Approve/reject/waitlist, roster checks, capacity and check-in |
| `/admin/tournaments/[id]/operations` | Competition operations | Groups/lobbies, seeding, rounds, schedules and room publishing |
| `/admin/tournaments/[id]/matches/[matchId]` | Tournament match console | Participants, kills, placements, score calculation, disputes and verification |
| `/admin/tournaments/[id]/standings` | Standings control | Preview, recalculate, verify and publish standings |
| `/admin/players` | Player management | Search, profiles, status and history |
| `/admin/teams` | Team management | Teams, rosters and eligibility conflicts |
| `/admin/leaderboards` | Ranking management | Published ranking views and tournament filters |
| `/admin/announcements` | Content management | Draft, schedule, publish and archive |
| `/admin/reports` | Reports | Booking volume, match operations and tournament summaries |
| `/admin/audit-logs` | Audit trail | Searchable immutable action history |
| `/admin/users` | Admin access | Admin roles and permission assignment; super-admin only |
| `/admin/settings` | Platform settings | Formats, scoring defaults, policies and configurable options |

### Navigation rules

**Public header:** Home · Tournaments · Matches · Leaderboards · Teams · News. Sign in / Player account at the right.

**Player navigation:** Overview · Book a Match · My Bookings · Tournaments · Teams · Statistics. Notifications and profile/settings in the account menu.

**Admin navigation:** Overview · Esports Operations · Custom Bookings · Matches · Players & Teams · Leaderboards · Announcements · Reports · Audit Logs · Settings.

On mobile, use a compact menu and preserve the primary action. Do not compress the entire admin navigation into tiny icons without labels or tooltips.

---

## 4. End-to-end business workflows

### Workflow A — Player registration and first visit

1. Visitor opens the public homepage.
2. Visitor can browse tournaments, matches, results and public leaderboards without signing in.
3. Visitor selects Register or Sign in.
4. Authentication succeeds.
5. Player completes required profile fields (IGN and Free Fire UID where required).
6. Server validates and saves the profile.
7. Player lands on the account overview, not an admin dashboard.
8. The overview shows only real account data and clear next actions.

**Failure handling:** show field-level validation, duplicate-account/UID guidance where applicable, retryable network errors and a clear recovery route. Never pretend the profile was saved before server confirmation.

### Workflow B — Custom-room booking request

1. Player opens Book a Match.
2. Player chooses an enabled format (for example 1v1, 1v2, 2v2, 3v3, 4v4, 5v5 or 6v6).
3. Player chooses Free or Super Chat-supported request.
4. If Super Chat is selected, show a concise explanation that an admin manually checks the live-stream context; it does not guarantee approval.
5. Player adds optional reference/context and availability if the platform configuration requires it.
6. Player reviews the request summary and submits.
7. Server validates the player, format and request, then creates a unique booking reference in `PENDING_REVIEW`.
8. Player sees a confirmed submission page and the booking appears in My Bookings.
9. Admin receives the request in the review queue.

**Important:** this is a single-player request. Do not create opponent search, opponent acceptance, public join slots or a matchmaking lobby.

### Workflow C — Admin reviews a booking

1. Admin opens Pending Review.
2. Admin opens the booking detail page.
3. Admin sees player IGN/UID, requested format, request type, availability, player note and any supplied live/Super Chat reference.
4. Admin may inspect relevant live-stream context and available kill/performance history.
5. Admin records private verification notes.
6. Admin chooses Approve or Reject (or Request Clarification only if that state is deliberately implemented).
7. Server checks admin permission and current booking state, then commits the decision and audit event in one transaction.
8. Player receives a notification and sees the decision in the booking timeline.

**Decision rules:**
- Both Free and Super Chat requests require manual admin review.
- Super Chat is not an automatic approval or guaranteed priority.
- Kill count and performance are contextual evidence, not an automatic decision formula.
- Internal notes must never be sent to the player.
- Rejected requests cannot proceed into match scheduling unless an explicit reopen workflow is implemented and audited.

### Workflow D — Approved booking becomes a match

1. Approved booking appears in the scheduling queue.
2. Admin assigns date/time and any required match instructions.
3. Admin creates/links the match record.
4. Operational state becomes `UPCOMING`.
5. Admin may reschedule; previous schedule and reason remain in history.
6. Admin adds room ID/password privately.
7. Admin explicitly publishes room credentials to the allowed audience.
8. At match start, admin changes state to `IN_PROGRESS`.
9. After the actual match, admin marks it `COMPLETED` only when the match has ended.
10. Admin records the outcome separately.

**Room security:** credentials are never included in public tournament or booking list payloads. Fetch them only after server-side authorization for the booking owner/eligible participants and authorized admins, and only after publication.

### Workflow E — Result entry, verification and correction

1. Admin opens the match control room.
2. Admin confirms the match is complete.
3. Admin selects the outcome: `BOOYAH`, `DEFEAT`, `DRAW` or `NO_RESULT` (with cancellation represented by the operational state `CANCELLED`).
4. Admin enters optional kills, placement, evidence/reference and notes where the match type supports them.
5. UI shows a review summary before saving.
6. Server validates values and permissions, then stores the result record and audit event.
7. Result moves through the configured verification state (for example `DRAFT` → `PENDING_VERIFICATION` → `VERIFIED`).
8. Authorized admin publishes the result.
9. Player sees the published result and match history updates from the authoritative record.
10. If a correction is needed, admin starts a correction action, supplies a mandatory reason, previews before/after values and confirms.
11. Server creates a new result version/correction event. It must not silently erase the prior value.
12. Recalculate any affected statistics and tournament standings from authoritative records.

**Never conflate these fields:**
- Match operational status: UPCOMING / IN_PROGRESS / COMPLETED / CANCELLED.
- Match outcome: BOOYAH / DEFEAT / DRAW / NO_RESULT.
- Result verification: DRAFT / PENDING_VERIFICATION / VERIFIED / DISPUTED.
- Result publication: UNPUBLISHED / PUBLISHED.

A match may be COMPLETED while its result is still PENDING_VERIFICATION and UNPUBLISHED.

### Workflow F — Tournament creation and launch

1. Admin creates a tournament in DRAFT.
2. Admin configures title, banner, game, BR/CS mode, solo/team participation, format, roster limits, maps, rules, capacity, registration dates, tournament schedule and scoring rules.
3. System validates the configuration and highlights missing required fields.
4. Admin previews the public tournament page.
5. Admin publishes and opens registration.
6. Players register individually or as teams according to tournament rules.
7. Registration state is recorded; capacity and duplicate constraints are enforced in the database.
8. Admin reviews registrations, resolves roster conflicts, waitlists or rejects where configured.
9. Admin closes registration and optionally opens check-in.
10. Admin locks rosters and seeds participants/groups/lobbies.
11. Admin publishes the schedule.

Tournament lifecycle: `DRAFT` → `REGISTRATION_OPEN` → `REGISTRATION_CLOSED` → optional `CHECK_IN` → `LIVE` → `RESULTS_PENDING` → `COMPLETED` → `ARCHIVED`. `CANCELLED` is an authorized alternate terminal path. Do not infer tournament completion from a single match.

### Workflow G — Tournament match and standings

1. Admin creates rounds/groups/lobbies/matches according to the selected tournament structure.
2. Admin assigns approved participants and schedules matches.
3. Admin publishes room details to the intended participants.
4. Admin marks matches in progress and records completion.
5. Admin enters BR kills and placement, or CS winner/loser and score/series details as appropriate.
6. Server validates participant membership, duplicates, non-negative kills and valid placement.
7. Scoring engine applies the tournament's active, versioned scoring rules.
8. Admin previews computed match points and standings.
9. Admin verifies results and publishes them.
10. Public tournament page displays provisional or final standings with last-updated time.
11. Corrections require reason, before/after audit and recalculation.

BR and CS scoring must be different configurable rule sets. Never hardcode one universal points table. A published tournament must retain the scoring-rule version used to calculate its results.

---

## 5. State model — source of truth

Use independent state dimensions. Do not store all of these in one `status` column.

### Booking review state

- `PENDING_REVIEW`
- `APPROVED`
- `REJECTED`
- `WITHDRAWN`

### Match operational state

- `NOT_SCHEDULED`
- `UPCOMING`
- `IN_PROGRESS`
- `COMPLETED`
- `CANCELLED`

### Match outcome

- `BOOYAH`
- `DEFEAT`
- `DRAW`
- `NO_RESULT`

### Result verification state

- `DRAFT`
- `PENDING_VERIFICATION`
- `VERIFIED`
- `DISPUTED`

### Result publication state

- `UNPUBLISHED`
- `PUBLISHED`

### Tournament lifecycle

- `DRAFT`
- `REGISTRATION_OPEN`
- `REGISTRATION_CLOSED`
- `CHECK_IN`
- `LIVE`
- `RESULTS_PENDING`
- `COMPLETED`
- `CANCELLED`
- `ARCHIVED`

### Registration state

- `PENDING`
- `APPROVED`
- `WAITLISTED`
- `REJECTED`
- `WITHDRAWN`
- `DISQUALIFIED`
- `CHECKED_IN`
- `NO_SHOW`

### Transition enforcement

- A booking can be approved/rejected only from PENDING_REVIEW.
- Only an approved booking can be scheduled.
- A match can start only from UPCOMING (or an explicitly audited admin override).
- A result can be recorded only against a completed match, except a documented provisional workflow.
- A result cannot be published until verified.
- A published result correction requires reason and a new audit/version record.
- A tournament cannot open registration until required configuration is valid.
- A tournament cannot be completed until required matches/results are resolved or explicitly waived by an authorized admin.
- All transitions are server-side, transactional and permission-checked.

---

## 6. Popups, dialogs, drawers and menus — interaction policy

Do not use a popup for every action. Each interaction must use the smallest suitable surface.

### Use a modal dialog for

- Confirm booking withdrawal.
- Confirm approve/reject decision when a final confirmation is useful.
- Confirm cancellation of a match or tournament.
- Confirm publishing/unpublishing a result or standings.
- Confirm a destructive or irreversible action.
- Confirm result correction after showing the before/after diff.

### Use a side drawer for

- Quick inspection of a booking from the queue.
- Player/team quick profile.
- Match summary without losing list filters.
- Notification details.

A drawer is for inspection and small actions. If the task has multiple sections, substantial fields or a long validation process, open the full detail page.

### Use a dedicated page or wizard for

- Create/edit tournament.
- Tournament scoring configuration.
- Tournament registration and roster management.
- Match result entry with multiple participants.
- Booking review with substantial player/live context.
- Player profile editing.
- Admin role and permission management.

### Use a dropdown/menu for

- Account actions.
- Table row secondary actions.
- Filter presets and sort options.
- Contextual navigation.

### Use a toast for

- Confirmed successful save/update.
- Copied room ID/password.
- Non-blocking notification acknowledgement.

Toasts must not replace field validation, important errors, or a visible state change.

### Dialog content requirements

Every dialog must have:
- A specific title and concise explanation.
- Clear primary and secondary actions.
- Loading/disabled state while saving.
- Field-level validation when applicable.
- Escape/close behavior that does not discard unsaved data silently.
- Focus management and keyboard accessibility.
- A clear error if the server rejects the operation.

Avoid nested modals. Avoid giant forms in tiny dialogs. Avoid browser `alert()`/`confirm()` as the product UI.

---

## 7. Visual design direction — premium esports, Kanthari identity

### Brand direction

A modern Free Fire esports website with a confident, competitive identity and Kanthari Gaming's feminine pink accent—not a childish pink template and not a generic enterprise dashboard.

**Base palette**
- Deep near-black / graphite backgrounds.
- Layered charcoal surfaces.
- Bright magenta / hot pink as the signature accent.
- Restrained violet for secondary emphasis.
- White and cool gray typography.
- Green, amber and red reserved for meaningful operational statuses.

Pink is a brand accent, not the background for every card. Keep the competitive identity strong.

### Public website visual language

- Large editorial hero with tournament artwork or approved game/brand visuals.
- Strong condensed display typography for event titles; highly readable body typography.
- Live and upcoming match strips.
- Tournament cards with clear status, mode, format and date.
- Real player/team identity and ranking tables.
- Angular or clipped accents used sparingly; controlled glow, not excessive neon.
- Strong image hierarchy and consistent artwork aspect ratios.
- Navigation that resembles an esports organization website, not a left-sidebar admin product.
- Motion for transitions and live state emphasis only; respect reduced-motion settings.

### Player portal visual language

- Reuse the public brand, but reduce decorative content.
- Prioritize next action, booking state, tournament status and latest result.
- Short forms, clear progress and a readable timeline.
- Mobile-first touch targets and sticky primary action only where useful.

### Admin visual language

- Same colors, typography and components, but a separate operational shell.
- Compact tables with filters, bulk selection where safe, status chips and row actions.
- Persistent page title, breadcrumbs and contextual actions.
- Detailed record timeline and audit visibility.
- Avoid oversized KPI cards that push actual work below the fold.

### Design system requirements

Create tokens for:
- Color, typography, spacing, radius, shadows, borders and motion.
- Buttons: primary, secondary, destructive, ghost and icon.
- Inputs: text, number, select, date/time, textarea and search.
- Badges/status chips with a consistent semantic map.
- Cards, tabs, tables, pagination, breadcrumbs and navigation.
- Dialogs, drawers, tooltips, dropdowns, toasts and banners.
- Skeletons, empty states, error states and permission-denied states.

Do not mix icon families or use emoji as primary interface icons. Keep responsive behavior and keyboard focus consistent.

---

## 8. Page-level content and UI behavior

### Homepage section order

1. Global navigation and account action.
2. Hero: KTR Esports identity, current featured competition and primary CTA.
3. Live now: only genuinely live matches.
4. Upcoming tournaments: registration state and date.
5. Recent verified results.
6. Leaderboard preview.
7. Teams/players spotlight where real data exists.
8. Announcements.
9. Footer with rules, about and social/community links.

If no live matches exist, show a designed empty state such as “No matches live right now” with upcoming events. Never fabricate a live badge.

### Tournament detail tabs

- Overview
- Rules
- Participants / Teams
- Schedule
- Standings
- Results

Only show tabs that make sense for the tournament's current state and configuration. Do not hide essential public rules behind login.

### Booking detail timeline

Show a chronological timeline:
- Request submitted
- Under admin review
- Approved/rejected
- Scheduled/rescheduled
- Room details published (only to permitted user)
- Match started
- Match completed
- Result verified
- Result published

Only render events that actually happened. Player-facing notes and admin-only notes must be separate data fields and separate API projections.

### Admin match control room sections

- Match overview and participants.
- Schedule and operational state.
- Room credentials and publication controls.
- Result entry.
- Verification and publication.
- Match event/audit timeline.

Do not put result editing behind a generic status dropdown. Give result entry its own explicit form and confirmation.

---

## 9. Data and backend contracts required by the UI

The interface must be driven by persistent server data. Suggested logical entities (adapt to existing schema after inspection):

- users, roles, user_roles
- player_profiles
- booking_formats
- custom_bookings
- booking_reviews
- matches
- match_room_credentials
- match_results
- match_result_versions or result_corrections
- teams, team_members, team_invitations
- tournaments
- tournament_registrations
- tournament_rosters
- tournament_rounds, tournament_groups
- tournament_matches
- match_player_stats, match_team_results
- scoring_rules, scoring_rule_versions
- leaderboard_publications or leaderboard_snapshots
- announcements
- notifications
- admin_activity_logs

### API/action contract

For every mutation:
1. Authenticate actor.
2. Authorize role and record ownership.
3. Validate payload and current state.
4. Execute transaction and enforce constraints.
5. Write audit event for privileged action.
6. Return canonical updated record/state.
7. Trigger notification only after successful commit.
8. UI updates from returned server data or a fresh query.

Never trust status, score, kill count, user ID, price/priority or permission values supplied by the browser without server validation.

### Result integrity

- Store raw per-match kills/placement/winner/score as source records.
- Derive totals and leaderboards from source records plus a scoring-rule version.
- Preserve prior published result values.
- Require a correction reason and actor.
- Keep a reproducible record of what changed and when.
- Distinguish provisional, verified and published data in every API response and UI.

---

## 10. Permissions and visibility matrix

| Capability | Visitor | Player | Admin | Super admin |
|---|---:|---:|---:|---:|
| Browse public tournaments/results | Yes | Yes | Yes | Yes |
| View public player/team profiles | Yes | Yes | Yes | Yes |
| Submit own booking | No | Yes | Optional test/admin policy | Optional |
| View own booking | No | Yes | Yes | Yes |
| View another player's private booking | No | No | Yes, authorized | Yes |
| Approve/reject booking | No | No | Yes | Yes |
| Publish room credentials | No | No | Yes | Yes |
| Enter/correct official results | No | No | Yes, audited | Yes |
| Register for tournament | No | Yes | No as player unless explicitly supported | No as player unless explicitly supported |
| Manage tournament | No | No | Yes | Yes |
| Change scoring after publication | No | No | Restricted, reason + audit | Yes, reason + audit |
| Manage admin roles | No | No | No | Yes |
| Read internal audit logs | No | No | Permission-scoped | Yes |

All rows must be enforced server-side. UI hiding is only a usability layer.

---

## 11. Error, loading, empty and success states

Every major page and mutation must define all applicable states.

- **Loading:** skeletons that preserve layout; avoid full-page spinners for ordinary queries.
- **Empty:** explain why there is no data and offer a relevant next action.
- **Error:** human-readable message, retry where safe, preserve form input.
- **Validation:** show the problem next to the field and summarize if multiple fields fail.
- **Permission denied:** explain that the action is unavailable; do not leak record existence or private details.
- **Conflict:** refresh the record and explain that another admin changed it.
- **Success:** show only after database confirmation and update the visible timeline/status.
- **Offline/network failure:** do not discard entered result data; do not claim a save succeeded.

For concurrent admin work, use optimistic concurrency/version checks so two admins cannot silently overwrite each other's result or status update.

---

## 12. Build strategy — audit first, then vertical slices

Do not implement all pages independently. Build complete user journeys through the database, backend, permissions and UI.

### Phase 0 — Code and product audit

- Inventory repository routes, components, actions, database schema and dependencies.
- Compare current behavior with this document and PRODUCT_SPEC.
- Identify duplicate/contradictory status fields.
- Trace booking submission → review → scheduling → result → player display.
- Trace tournament creation → registration → match → score → standings → publication.
- List broken controls, mock data and missing authorization.
- Produce an issue list grouped by critical, high, medium and polish.
- Do not deploy during this audit.

**Exit gate:** route map, data-flow map, state transition map and defect list exist.

### Phase 1 — Architecture and design foundation

- Confirm framework and existing database/auth integration.
- Establish route groups for public, player and admin experiences.
- Establish server-only data access and authorization helpers.
- Build design tokens and responsive components.
- Implement public shell, player shell and admin shell.
- Add shared loading/empty/error/permission states.

**Exit gate:** all three shells are responsive, branded and navigable; no fake production data.

### Phase 2 — Identity and player foundation

- Authentication and account recovery.
- Player profile and Free Fire identity.
- Role/permission enforcement.
- Profile privacy and ownership.
- Audit log foundation.

**Exit gate:** visitor/player/admin route protection and server authorization tests pass.

### Phase 3 — Tournament core (first-class esports path)

- Tournament configuration and lifecycle.
- Public tournament pages.
- Solo/team registration and capacity integrity.
- Registration review, waitlist and roster lock.
- Rounds/groups/lobbies and match scheduling.

**Exit gate:** a real tournament can be created, published, registered for and scheduled using persistent data.

### Phase 4 — Tournament results and scoring

- BR and CS-specific match result entry.
- Kill/placement validation.
- Versioned configurable scoring.
- Standings calculation.
- Result verification, correction and publication.
- Public leaderboards and tournament history.

**Exit gate:** test fixtures prove calculations; corrections are auditable and standings reproduce correctly.

### Phase 5 — Custom booking and match operations

- Free and Super Chat request flow.
- Admin review queue and decision.
- Scheduling and rescheduling.
- Room credential privacy/publication.
- Upcoming/in-progress/completed/cancelled operations.
- BOOYAH/DEFEAT/DRAW/NO_RESULT result workflow.
- Player booking timeline and notifications.

**Exit gate:** a booking can be submitted, manually reviewed, scheduled, operated, completed and published end-to-end.

### Phase 6 — Admin operations and community

- Player/team administration.
- Announcements.
- Reports and operational filters.
- Notification center.
- Audit log UI.
- Admin permission management.

**Exit gate:** all privileged actions are traceable and permission-scoped.

### Phase 7 — Hardening and release

- Unit, integration and end-to-end tests.
- Role/ownership and room credential security tests.
- Concurrency and duplicate registration tests.
- Responsive review across phone/tablet/desktop.
- Accessibility and reduced-motion review.
- Error monitoring, backup and restore documentation.
- Production environment validation.
- Deployment only after release gates pass.

---

## 13. Mandatory test scenarios

### Booking and match tests
- Free booking starts pending review.
- Super Chat booking starts pending review.
- Super Chat selection never auto-approves.
- Player cannot approve their own booking.
- Player cannot view another player's private booking.
- Rejected booking cannot be scheduled.
- Approved booking can be scheduled and rescheduled with history.
- Room credentials are hidden before publication.
- Unrelated player cannot read room credentials after publication.
- Match completion does not automatically invent an outcome.
- BOOYAH/DEFEAT/DRAW/NO_RESULT is stored separately from operational status.
- Result correction requires reason and retains previous version.
- Player sees only published result.

### Tournament tests
- Invalid tournament cannot be published.
- Registration closes at configured boundary.
- Duplicate registration is rejected by database constraint.
- Capacity cannot be exceeded under concurrent registration.
- Team roster changes respect lock state.
- Match participants must be eligible/registered or use an audited override.
- Negative kills and invalid placement are rejected.
- BR and CS scoring use the correct configured rules.
- Published scoring version remains identifiable.
- Correction recalculates affected standings and retains history.
- Provisional standings are not labelled final.
- Tournament cannot be marked complete while required results remain unresolved without an authorized override.

### UI tests
- Public visitor sees no private navigation.
- Player sees no admin controls.
- Admin pages work on mobile and desktop.
- Every button has a real action or is clearly disabled with explanation.
- Dialog cancel does not accidentally submit.
- Double-clicking a submit action does not create duplicates.
- Server error preserves entered form data.
- Empty states do not display fabricated metrics.

---

## 14. Definition of done

A page or feature is complete only when all applicable criteria are satisfied:

- Correct audience and route protection.
- Correct business workflow and state transitions.
- Real database read/write behavior.
- Server-side validation and authorization.
- No hardcoded production records.
- Loading, empty, error, success and conflict states.
- Responsive layout and accessible interactions.
- Correct dialog/drawer/page choice.
- Audit history for privileged changes.
- Automated tests for critical behavior.
- User-visible state reflects the server-confirmed result.
- Documentation is updated.

A visually finished screen with non-functional controls is not complete.

---

## 15. Execution rules

1. Treat this document and PRODUCT_SPEC.md as the product contract.
2. Inspect existing code before replacing it; preserve working functionality unless it conflicts with the contract.
3. Work in vertical slices, not disconnected mock pages.
4. Build esports/tournament workflows as a primary product pillar.
5. Keep public website, player portal and admin operations distinct.
6. Do not invent business rules, payment verification, automatic results or external integrations.
7. Do not seed fake production records or use hardcoded status counters.
8. Do not deploy or publish a partial implementation as complete.
9. Run lint, type checks, tests and production build after each meaningful phase.
10. Record unresolved assumptions in documentation instead of silently deciding them.
11. Update the implementation checklist as each verified feature is completed.
12. Report honestly what is implemented, tested, blocked or not started.

**Final product test:** a visitor can discover esports activity, a player can register or request a custom match, and an authorized admin can operate the competition and publish verified results—with each audience seeing only the information and actions they are allowed to access.
