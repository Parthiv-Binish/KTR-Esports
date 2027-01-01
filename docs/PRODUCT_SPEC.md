# KTR Esports — Product & Functional Specification

**Project:** KTR Esports (Kanthari Gaming Esports)  
**Repository:** `Parthiv-Binish/KTR-Esports`  
**Document status:** Product baseline / implementation source of truth  
**Last updated:** 2027-01-01

## 1. Product vision

KTR Esports is a Free Fire esports platform combining:
- Custom match-slot booking with manual admin approval.
- Free and YouTube Super Chat-supported booking requests.
- Admin-managed match operations, status updates and match outcomes.
- Competitive tournaments, team/player registration, match schedules, kill reporting, scoring and leaderboards.
- Player profiles and match/tournament history.
- A powerful admin control center and a simple mobile-first player experience.

This is not an opponent-matching marketplace. A player submits a booking request for a match format. Other players do not join that booking as an opposing side. Admins manage the booking and the actual match.

## 2. Product principles

1. **Admin-controlled operations:** Booking approval, scheduling, match progression and result publication are controlled by authorized admins.
2. **Human verification:** Super Chat eligibility and other context are checked by admins against the live stream and available evidence. Do not assume a payment gateway or automatic Super Chat verification.
3. **Esports-first:** Keep custom bookings and formal tournaments as distinct modules that share player profiles, match records and statistics where appropriate.
4. **Database-backed:** Production data must be persisted in PostgreSQL (Neon). No mock or hardcoded production records.
5. **Secure by default:** All privileged mutations run server-side and enforce role permissions.
6. **Auditable:** Record who approved, rejected, rescheduled, edited, scored or completed each record, and when.
7. **Mobile-first:** Booking, status tracking and tournament discovery must work well on mobile.
8. **Configurable rules:** Formats, fees/eligibility rules, tournament scoring and registration limits should be configurable rather than embedded in UI code.

## 3. Roles and permissions

### Player
- Create an account and sign in.
- Maintain Free Fire profile information (IGN, UID and profile details).
- Submit free or Super Chat-supported custom match booking requests.
- View own booking status, schedule, result and history.
- Browse tournaments and register where eligible.
- Create/manage teams and invitations if team registration is enabled.
- View published tournament standings, kill stats and leaderboards.
- Cannot approve bookings, alter results or edit other players' records.

### Admin / moderator
- Review and approve/reject booking requests.
- Verify Super Chat context using the live stream and available records.
- Consider kill count, player performance, eligibility, availability, stream context and other admin-defined criteria.
- Create, edit, schedule, reschedule, cancel and complete matches.
- Publish room ID/password and match instructions to eligible users.
- Record match outcomes, kills, placements and notes.
- Manage players, teams, tournaments, registrations, rounds, scoring and announcements.
- Correct results with an audit reason.
- View operational and audit logs.

### Super admin
- All admin capabilities.
- Manage admin roles and permissions.
- Configure booking formats, tournament defaults, scoring rules and platform settings.
- Review audit logs and sensitive administrative actions.

Enforce authorization on the server for every privileged action. Hiding an admin button in the frontend is not authorization.

## 4. Custom match booking

### 4.1 Supported formats

The format is selected by the player when requesting a booking. Initial examples:
- 1v1
- 1v2
- 2v2
- 2v3
- 3v3
- 4v4
- 5v5
- 6v6

The system should support configurable formats so admins can add or disable formats without a code release. The notation describes the requested match format only; it does not create opponent-side registration or a public joinable lobby.

### 4.2 Booking types

**Free**
- No Super Chat requirement.
- Submitted to the same admin review queue.
- Approval is not automatic.

**Super Chat**
- Player indicates that the request is associated with a YouTube live-stream Super Chat.
- Admin checks the relevant live stream/context and available Super Chat information.
- Admin may consider the Super Chat alongside kill count, player performance, eligibility, availability and other relevant context.
- Super Chat does not automatically guarantee approval, priority, a win, or a booking.
- No payment gateway, automatic charge, refund flow or automatic YouTube payment verification is assumed in this product baseline.

The admin makes the approval decision. Do not invent fixed Super Chat tiers or automatic priority rules unless admins later configure them.

### 4.3 Booking request data

A booking should capture:
- Unique booking reference.
- Requesting player/account.
- Player IGN and Free Fire UID snapshot where appropriate.
- Requested format.
- Booking type: FREE or SUPER_CHAT.
- Optional player-provided live stream / Super Chat reference or note.
- Preferred date/time or availability window, if scheduling is part of the configured flow.
- Player note.
- Created timestamp.
- Admin review state, reviewer, review timestamp and internal review note.
- Final scheduled match time and match instructions.
- Room credentials, hidden until the admin chooses to publish them.

Do not require the player to add an opponent or wait for an opposing team to join.

### 4.4 Booking lifecycle

Recommended separate review and operational states:

**Review state**
- PENDING_REVIEW
- APPROVED
- REJECTED
- WITHDRAWN

**Match operational state**
- NOT_SCHEDULED
- UPCOMING
- IN_PROGRESS
- COMPLETED
- CANCELLED

A request is first PENDING_REVIEW. Admin approval moves it to APPROVED. Admin then schedules it as UPCOMING. At match start, admin sets IN_PROGRESS. After the match, admin sets COMPLETED and records the result. Rejected or withdrawn requests do not enter the match lifecycle. Admins may cancel an approved/scheduled match with a reason.

Keep review state and operational state separate in the database so approval does not get confused with match progress.

### 4.5 Match outcomes

Admin-recorded outcome options:
- BOOYAH — victory / winner.
- DEFEAT — loss.
- DRAW — tied result.
- CANCELLED — match did not proceed.
- NO_RESULT — completed/closed without a valid result, where needed.

Store outcome separately from operational status. A match can be COMPLETED with a BOOYAH, DEFEAT, DRAW or NO_RESULT outcome. CANCELLED is an operational state and may also be shown as the user-facing outcome.

### 4.6 Admin review decision

The admin review screen should show the information needed to make a manual decision:
- Player account, IGN and UID.
- Booking type and requested format.
- Player note and optional Super Chat/live reference.
- Admin-only verification notes.
- Relevant player match history and kill statistics, where available.
- Current availability and scheduling conflicts.
- Approve, reject, request clarification (optional), or withdraw/cancel actions.

Approval is an explicit admin action. The system must not infer approval from a Super Chat message or kill count.

### 4.7 Room details

Admins can add, edit, publish, hide or remove:
- Free Fire room ID.
- Room password.
- Joining instructions.
- Credential publication timestamp.

Room credentials must not be exposed to unrelated users or before the admin publishes them. Access policy should be configurable; default to the booking owner and authorized admins.

## 5. Player portal

### Main areas
- Dashboard: upcoming bookings, pending review, latest results and tournament activity.
- Profile: display name, IGN, Free Fire UID, avatar and account settings.
- Book a match: format selection, Free/Super Chat selection, optional context note and submit.
- My bookings: review state, operational status, scheduled time, admin notes visible to player, room details when published and result.
- Tournaments: browse, view rules, register and track status.
- Teams: create team, manage roster and invitations if team mode is enabled.
- Statistics: match history, wins/losses/draws, kill totals and tournament stats.
- Leaderboards: published rankings and tournament standings.

Player-facing admin notes must be deliberately separated from internal review notes. Never leak internal notes.

## 6. Tournament and esports management

Custom bookings are not the same thing as tournaments. The platform must support a separate tournament module.

### 6.1 Tournament administration
Admins can:
- Create, edit, publish, close, archive and delete/soft-delete tournaments.
- Configure title, description, banner, game, mode, format, rules and eligibility.
- Set registration open/close dates, tournament dates, capacity and slot limits.
- Configure solo or team participation as required.
- Configure rounds, groups, match schedules, maps and room details.
- Approve/reject registrations if manual registration review is enabled.
- Publish announcements, schedules, results and standings.

### 6.2 Tournament participation
- Players can browse published tournaments and register.
- Team-based tournaments can use teams, captains, rosters and invitations.
- Solo registrations must not require a team.
- Prevent duplicate registrations and capacity overbooking.
- Clearly show registration state and tournament rules.
- Support BR and CS modes where enabled by tournament configuration.
- Support solo, duo, squad and configured team sizes where enabled.

### 6.3 Tournament matches and stats
- Admins create and schedule tournament matches/rounds.
- Admins enter player kills and placement/result information per match.
- Team and individual statistics are derived from match-level records.
- Scoring rules are configurable per tournament; do not hardcode a universal points table.
- Recalculate totals when an authorized admin corrects a match record.
- Publish leaderboards only when admins choose to publish them.
- Keep a full correction history.

### 6.4 Leaderboards
Support, as applicable:
- Tournament overall standings.
- Team standings.
- Individual player standings.
- Per-round standings.
- Total kills.
- Placement points.
- Combined tournament points.
- MVP / top fragger rankings.

Every leaderboard must identify the tournament and scoring-rule version used.

## 7. Admin control center

### Overview
- Pending booking approvals.
- Free vs Super Chat booking counts.
- Upcoming and in-progress matches.
- Recently completed matches.
- Tournament registration and capacity summaries.
- Recent admin activity.

### Booking management
- Search/filter by booking ID, player, format, booking type, review state, match state and date.
- View full booking and player context.
- Approve/reject with internal notes.
- Schedule/reschedule.
- Update UPCOMING / IN_PROGRESS / COMPLETED / CANCELLED.
- Enter result and notes.
- Publish/edit/hide room credentials.
- Cancel or soft-delete with confirmation and reason.

### Player/team management
- Search and view profiles.
- Edit permitted profile fields.
- Suspend/restore accounts.
- View booking and tournament history.
- Manage teams, rosters and invitations.
- Never allow admins to silently overwrite player identity or historical stats.

### Tournament management
- Full tournament CRUD and lifecycle.
- Registration and slot management.
- Match/round scheduling.
- Kill entry and score correction.
- Leaderboard preview and publish controls.
- Tournament announcements.

### Audit and reports
- Admin activity history.
- Booking approval/rejection history.
- Match status transition history.
- Result and kill corrections.
- Tournament configuration/scoring changes.
- Exportable operational reports where implemented.

## 8. Data model — proposed PostgreSQL entities

The implementation may normalize or rename these entities, but must preserve the relationships and auditability.

- `users`: authenticated identities and account state.
- `roles`, `user_roles`: authorization.
- `player_profiles`: IGN, Free Fire UID and player profile.
- `booking_formats`: configurable format definitions (e.g. 1v1, 2v2).
- `custom_bookings`: booking request, owner, format, type, notes and lifecycle.
- `booking_reviews`: reviewer, decision, reason and verification notes.
- `matches`: scheduled match details and operational status.
- `match_room_credentials`: protected room ID/password and publication state.
- `match_results`: outcome, winner/result notes and publication state.
- `teams`: team profile and captain.
- `team_members`: roster membership and role.
- `team_invitations`: team invite lifecycle.
- `tournaments`: tournament metadata and configuration.
- `tournament_registrations`: player/team registration and approval state.
- `tournament_rounds`: round/group structure.
- `tournament_matches`: tournament-specific scheduled matches.
- `match_player_stats`: player kills and individual match stats.
- `match_team_results`: team placement and match results.
- `scoring_rules`: configurable scoring rules with versioning.
- `leaderboard_snapshots` (optional): published standings snapshots.
- `announcements`: player-facing notices.
- `notifications`: in-app booking/tournament updates.
- `admin_activity_logs`: actor, action, entity, before/after summary, reason and timestamp.

Use foreign keys, unique constraints, indexes and transactions. Store timestamps in UTC and render in the user's locale. Avoid duplicating derived scores as authoritative source data; calculate from match records and versioned scoring rules, with snapshots only for publication/performance if needed.

## 9. Security, privacy and integrity

- Use Neon PostgreSQL as the persistent database.
- Use a secure authentication solution (Neon Auth/Better Auth or an existing approved provider).
- Keep database credentials and privileged secrets server-side only.
- Validate every request on the server.
- Enforce role and record ownership checks on every read/write.
- Use database transactions and unique constraints to prevent duplicate registrations and overbooking.
- Protect room credentials and internal admin notes.
- Rate-limit authentication and booking endpoints.
- Validate Free Fire UID, format IDs, timestamps and all user input.
- Use soft deletes for important business records.
- Require confirmation for destructive actions.
- Require a reason for sensitive corrections, rejection, cancellation and manual score adjustments.
- Log administrative actions without storing passwords or secrets in logs.
- Back up the database and document restore procedures.
- Do not trust client-calculated kills, scores, booking status or permissions.

## 10. UX and visual direction

- Premium esports website identity, not a generic SaaS booking template or dashboard-first public site.
- Deep graphite/near-black foundation, layered charcoal surfaces, magenta/hot-pink signature accent and restrained violet; white/cool-gray typography.
- Pink is a brand accent, not a full-page fill. Keep the competitive esports identity strong and avoid childish styling.
- Separate public esports website, player portal and protected admin operations experience.
- Public homepage prioritizes tournaments, live/upcoming matches, verified results, leaderboards, teams and announcements.
- Player experience is mobile-first, task-oriented and short-form.
- Admin experience uses dense readable tables, filters, record timelines and explicit operational controls.
- Distinct status labels for booking review, match operation, result verification and publication; never combine them into one status.
- Use dialogs for confirmations, drawers for quick inspection and dedicated pages for complex workflows.
- Accessible keyboard interactions, focus states, reduced-motion support and readable contrast.
- Full page inventory, popup policy and workflow details are defined in [UX_WORKFLOW_AUDIT.md](UX_WORKFLOW_AUDIT.md).
- Provide loading, empty, success, validation and error states for every major workflow.

## 11. Notifications

Notify players when:
- Booking request is received.
- Booking is approved or rejected.
- Match is scheduled or rescheduled.
- Match moves to in progress or completed.
- Room credentials are published or changed.
- Tournament registration is received/approved/rejected.
- Tournament schedule, room details or results are published.

Notifications should be persisted. Delivery channels (in-app, email, Discord or other integrations) are configurable and must not be assumed to exist until connected.

## 12. Non-functional requirements

- Responsive on mobile, tablet and desktop.
- Reliable concurrent booking and registration handling.
- Server-side validation and authorization.
- Paginated/filterable admin data tables.
- Consistent API error shapes and useful user-facing messages.
- Database migrations tracked in version control.
- Automated tests for permission boundaries and booking lifecycle.
- No mock/hardcoded production data.
- Observability for server errors and critical workflow failures.
- Document environment variables with names and purpose only; never commit secrets.

## 13. Acceptance criteria

### Custom bookings
- A signed-in player can submit a Free or Super Chat booking request.
- Player can choose an enabled format such as 1v1, 1v2, 2v2, 3v3, 4v4, 5v5 or 6v6.
- Booking is initially pending admin review.
- No opponent-side join flow or auto-created lobby exists.
- Admin can review player context, Super Chat/live context and available kill history.
- Admin alone approves or rejects.
- Admin can schedule and update the match through Upcoming, In Progress and Completed.
- Admin can record BOOYAH, Defeat, Draw or No Result.
- Player sees only their own booking and permitted published information.
- Room credentials remain private until explicitly published.

### Esports tournaments
- Admin can create and publish a tournament.
- Player/team can register according to tournament configuration.
- Admin can manage rounds and matches.
- Admin can enter kills and placement data.
- Configured scoring rules produce correct individual/team standings.
- Corrections are audited and leaderboards can be published.

### Security
- A player cannot call admin operations successfully.
- A player cannot view another player's private booking or unpublished room credentials.
- Admin actions are attributed to an authenticated admin.
- Duplicate registration and race-condition overbooking are prevented.

## 14. Implementation phases

1. Repository foundation, application structure, environment setup and CI checks.
2. Database schema, migrations, authentication and role authorization.
3. Player profiles and player portal shell.
4. Custom booking request flow (Free and Super Chat) and admin approval queue.
5. Match scheduling, status lifecycle, room credentials and result entry.
6. Tournament creation, registration and team management.
7. Tournament match operations, kill entry, configurable scoring and leaderboards.
8. Notifications, audit logs, reports and operational hardening.
9. Responsive polish, accessibility, automated tests and deployment.

## 15. Explicit decisions and non-goals

- A booking is submitted by one player; there is no opponent-side join requirement.
- Admin approval is mandatory for both Free and Super Chat booking types.
- Super Chat is manually checked by admins against the live stream/context; it is not an automatic payment integration.
- Admins may consider kill count, player performance and other context when deciding approval.
- Super Chat does not guarantee approval or a match outcome.
- Admins control match status and result publication.
- Custom match bookings and formal tournaments are separate product modules.
- Do not add automatic opponent matching, automatic booking approval, automatic Super Chat ranking, or automatic BOOYAH/result detection unless explicitly requested later.


## 16. Dedicated competitive esports system — first-class product

The tournament and competitive esports system is a primary product pillar, not a small extension of custom bookings. The platform must be designed around running real Free Fire competitions from registration through final standings.

### 16.1 Competition types and game modes

Tournament configuration must support:
- Battle Royale (BR) competitions.
- Clash Squad (CS) competitions.
- Solo, Duo and Squad formats for BR where applicable.
- Configurable team-based formats and roster sizes.
- Custom competition formats created by authorized admins.

Each tournament defines its own mode, participation type, roster rules, map pool, match count, rounds, registration capacity, schedule and scoring configuration. Do not assume every mode uses the same scoring model.

### 16.2 Tournament lifecycle

Recommended tournament states:
- DRAFT — admin-only preparation.
- REGISTRATION_OPEN — players/teams may register.
- REGISTRATION_CLOSED — no new registrations.
- CHECK_IN — optional attendance confirmation.
- LIVE — tournament matches are underway.
- RESULTS_PENDING — match records are being verified.
- COMPLETED — final results published.
- CANCELLED — tournament cancelled by an authorized admin.
- ARCHIVED — historical read-only state.

Tournament lifecycle is distinct from each individual match lifecycle. Admins can manage these states explicitly; do not auto-complete a tournament just because one match ends.

### 16.3 Registration and roster operations

Player experience:
- Browse upcoming, live and completed tournaments.
- Open a tournament detail page with rules, eligibility, format, schedule, prize information (if configured), capacity and registration deadline.
- Register as an individual or register a team according to tournament rules.
- See registration status, team roster and published announcements.
- Withdraw before the configured deadline if withdrawal is enabled.

Admin experience:
- Review registrations and player/team eligibility.
- Approve, reject, waitlist or disqualify registrations where configured.
- Manage slots, seed teams/players, assign groups and lock rosters.
- Resolve duplicate registrations and roster conflicts.
- Export participant lists where implemented.
- Record check-in and no-show state.

Use database constraints and transactions to prevent capacity overruns and duplicate entries.

### 16.4 Tournament structure and match operations

Support configurable structures:
- Single-stage standings / points table.
- Multiple rounds.
- Groups or lobbies.
- Qualifiers and finals.
- Knockout brackets for formats where suitable.
- Multi-match series.

Admins can create rounds, assign participants, schedule matches, set maps/lobbies, publish room credentials, mark attendance, record match completion and advance qualified participants. Structure is selected per tournament; do not force every tournament into a bracket.

Each tournament match should have:
- Tournament and round/group association.
- Match number and scheduled time.
- Mode, map and lobby/room reference.
- Participating players/teams.
- Operational status (scheduled, upcoming, in progress, completed, cancelled).
- Admin-entered player kills, placement and relevant match stats.
- Team placement/result.
- Verification state and admin notes.
- Published/unpublished state.

### 16.5 Kill entry, scoring and verification

Admin enters match data; players cannot directly alter official match stats.

For BR:
- Record each participant's kills per match.
- Record placement/rank.
- Apply the tournament's configured kill points and placement points.
- Calculate match points, cumulative player points and team points.
- Support tie-break rules configured for that tournament.

For CS:
- Record match winner and loser.
- Record map/round score and series result as applicable.
- Track player-level kills and other configured statistics when admins have the data.
- Use CS-specific tournament scoring rather than reusing BR placement scoring.

Scoring configuration must be editable before the tournament starts and versioned. Once official results are published, changing scoring rules must require an explicit admin action, reason and recalculation preview. Preserve prior values and a complete audit trail.

Recommended data validation:
- No negative kills or impossible placement values.
- Each player appears only once per match unless the format explicitly allows otherwise.
- Team roster and match participants must match approved registration/roster state, with admin override logged.
- Totals must be reproducible from stored match-level source data.

### 16.6 Esports standings and public pages

Public/player-facing tournament pages should include:
- Tournament overview, mode, format, rules and schedule.
- Registration status and participant/team list when public.
- Upcoming and live match schedule.
- Published room details only when intended for participants.
- Round-by-round results.
- Team standings and individual player standings.
- Kill leaderboard / top fraggers.
- MVP rankings based on configured criteria.
- Champion, runner-up and final placements after publication.
- Tournament history/archive.

Leaderboards must clearly distinguish live/provisional standings from final/verified standings. Show last-updated time and scoring-rule version where useful. Do not expose unpublished admin corrections.

### 16.7 Teams and player identity

Teams are reusable platform entities, but tournament rosters are snapshots/registrations:
- Team name, tag, logo/avatar, captain and members.
- Membership roles and invitation lifecycle.
- Captain-managed roster changes subject to tournament lock rules.
- Tournament registration stores the roster snapshot so later team edits do not rewrite historical tournament participation.
- Player profiles aggregate verified stats across tournaments, while tournament-specific stats remain separately viewable.

### 16.8 Esports admin workspace

Provide a dedicated tournament operations area, separate from custom booking management:
- Tournament creation wizard and configuration.
- Registration review, waitlist and roster lock.
- Groups/lobbies/rounds and participant seeding.
- Match schedule and room credential publishing.
- Live match control and result entry.
- Bulk kill/placement entry with validation.
- Standings preview and recalculation.
- Result verification and publish/unpublish.
- Disqualification, no-show and dispute handling.
- Audit trail for every official result correction.

### 16.9 Tournament acceptance criteria

- Admin can create a BR or CS tournament with configurable participation format and rules.
- Player can register individually or as a team when permitted.
- Admin can approve registrations, manage capacity, seed participants and lock rosters.
- Admin can create rounds/groups and schedule tournament matches.
- Admin can enter kills and placement for BR and match/series results for CS.
- Scoring is computed from configurable, versioned rules.
- Player and team standings update correctly after verified results.
- Admin can preview, verify and publish results.
- Public pages clearly distinguish provisional from final standings.
- Tournament history remains available after completion.
- Corrections preserve before/after values, reason, actor and timestamp.

## 17. Revised product navigation and information architecture

### Player-facing navigation
1. Home / Overview.
2. Tournaments — discover, register, schedules, standings and results.
3. Custom Matches — request a Free or Super Chat booking and track its admin-managed status.
4. Teams — roster and invitations.
5. Leaderboards — tournament standings, kills, MVP and player rankings.
6. Player Profile — IGN, UID, match history and statistics.
7. Notifications.

### Admin navigation
1. Overview.
2. Esports / Tournaments.
   - Tournament setup.
   - Registrations and teams.
   - Rounds, groups and seeding.
   - Match schedules and rooms.
   - Kill entry, scoring and standings.
   - Result verification and publication.
3. Custom Match Bookings.
   - Pending review.
   - Free and Super Chat requests.
   - Approved/upcoming/in-progress/completed.
   - Results and room credentials.
4. Players and Teams.
5. Leaderboards and Reports.
6. Announcements and Notifications.
7. Admin Roles, Settings and Audit Logs.

The esports/tournament workspace must be visible as a primary admin and player destination. Do not bury it under custom bookings.

## 18. Revised implementation priority

Build the platform in vertical slices, with esports tournament operations treated as a core release path:
1. Repository foundation, architecture, CI and design system.
2. Neon schema, authentication, player profiles, roles and authorization.
3. Tournament core: create/publish tournaments, registration, teams and capacity controls.
4. Tournament operations: rounds, groups, match schedules and room publishing.
5. Official stats: BR kills/placement, CS match results, configurable scoring and leaderboards.
6. Player tournament pages: registration, schedule, standings, results and history.
7. Custom booking: Free/Super Chat request, manual admin review, scheduling, statuses and outcomes.
8. Shared admin control center, audit logs, notifications and reports.
9. Security, concurrency, accessibility, automated tests and deployment hardening.

Custom booking remains an important product pillar, but it must not displace the competitive esports system in architecture, navigation or delivery priority.
