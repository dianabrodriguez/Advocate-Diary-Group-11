# Requirements traceability map: DRAFT

> Draft. Before you submit, check each row against the live site and fill in the test result columns in `test-notes.md`.
> Status key: **Implemented**, **Simulated** (works in the demo but stands in for a real service), **Deferred**, **Out of scope**.

| # | Case / UML behavior | Interview requirement | Prototype reference | Implemented feature | Status | Tests |
|---|---|---|---|---|---|---|
| 1 | Register → verify credentials → [valid] / [invalid → rejected] (use case, activity 11.2, sequence 11.3, state 11.5) | FR-06, SR-01, BR-01, DR-04 | Sign-in panel (no register path) | Register page with the Lawyer class fields + enrollment number. Format check, duplicate check, rejection message | Simulated (no Bar Council lookup) | TC-01, TC-02 |
| 2 | Login → success / unsuccessful (sequence 11.3, 11.4) | SR-02, BR-02 | "Welcome back" sign-in panel | Login with validation, generic error message, 30-second lockout after 5 failures, redirect to the page you were trying to open | Simulated | TC-03, TC-04 |
| 3 | Logout (use case, state 11.5) | SR-04 (auto-logout) | — | Log out button with confirmation. Auto-logout after 1/5/10/30 minutes of inactivity, 30-second warning | Implemented | TC-05, TC-06 |
| 4 | Main portal shows logs & calendar (state 11.5); View case details and logs | Interview stmt 5 (dashboard), NFR-02 | Overview dashboard shell | Overview: counts, 14-day agenda, recent log entries | Implemented | TC-07 |
| 5 | Add case → select case type [Civil / Criminal] → Add details → Update in view page (activity 2) | FR-01, FR-02, BR-03 | "My cases (0)" nav item | Two-step case form (type, then category, then details). New case appears in My cases and on the calendar | Implemented | TC-08, TC-09, TC-10 |
| 6 | Update details (use case) | FR-02 | — | Edit case form with the same validation | Implemented | TC-11 |
| 7 | Delete case (sequence 11.3 opt fragment) | — | — | Delete with confirmation. Also removes the case's logs, reminders and documents | Implemented | TC-12 |
| 8 | Upload documents (use case, activity 2; Admin per use case description) | FR-01, IR-03, C-04 | — | Multi-file upload per case by the lawyer or admin. Rejects files over 5 MB, empty files and program files. Download | Implemented (files over 1.5 MB stored by name only) | TC-13, TC-14 |
| 9 | Set reminders → Update calendar (use case, activity 2) | — | Calendar nav item | Reminders per case, past dates blocked. Shown on calendar and overview. Mark done | Implemented | TC-15, TC-16 |
| 10 | Update logs (Admin) / View logs | FR-05 | "Digital diary" nav item | Log book page (all cases) + log tab on each case. Admin can add updates to any case | Implemented | TC-17 |
| 11 | Update calendar (Admin) | — | Calendar nav item | Month calendar. Admin adds court notices that appear on the lawyer's calendar | Implemented | TC-18 |
| 12 | Filing online → Display links → Redirect to respective page | — | — | File online page (Florida Courts E-Filing Portal, CM/ECF, PACER, Supreme Court, Hillsborough Clerk). Confirmation, then opens the official portal in a new tab. Pop-up blocked message | Simulated (link only, no integration) | TC-19 |
| 13 | Download model forms → Display forms → Download | — | — | U.S. forms: search and filter, preview, download .txt | Implemented (demo templates) | TC-20 |
| 14 | Reference → Quick references | FR-03, BR-04, NFR-01 | "Case library" nav item | Searchable, filterable list of landmark U.S. court decisions with an empty state | Implemented (sample content) | TC-21, TC-22 |
| 15 | Reference → Books (problem statement: detailed information about laws) | BR-06 | "Legal resources" nav item | E-books page (U.S. Constitution, federal rules, Title 18, UCC) with summaries, key parts and links to the full text. Admin can edit the key parts | Implemented | TC-23 |
| 16 | Judicial exam information (problem statement) | — | — | Bar & judicial exams page (NextGen UBE, UBE, MPRE, Florida Bar exam, becoming a judge) | Implemented (general info) | TC-24 |
| 17 | View blogs and news updates (use case; public in state 11.5) | FR-04, BR-06 | "Legal updates" nav item | Public News & blogs page with News/Blog filter. Latest posts on the home page. Admin manages posts | Implemented (sample content) | TC-25 |
| 18 | Feedback → Add feedback | — | "Feedback" nav item | Validated feedback form with rating. Admin inbox with "mark reviewed" | Implemented | TC-26, TC-27 |
| 19 | Admin: displayLink / displayForms / displayRef (class 11.6) | — | — | Admin panel editors for links, forms, references, e-books, exams, news. URL validation | Implemented | TC-28 |
| 20 | Share case | FR-07 | — | Share button copies a case summary to the clipboard (falls back to a .txt download) | Simulated (nothing is sent) | TC-29 |
| 21 | Auto-save | BR-05, A-02 | — | Drafts of case, log and feedback forms saved while typing and restored on return | Implemented | TC-30 |
| 22 | Privacy disclosure | SR-03 | "Privacy & data information" link | Privacy & settings page, demo banner on every page | Implemented | TC-31 |
| 23 | Responsive web app | NFR-05, IR-01, IR-02, C-03 | Responsive meta tag | Layout tested at 1440 px and 390 px. Sidebar becomes a slide-out menu | Implemented | TC-32 |
| 24 | MySQL data store (deployment 11.8) | DR-02, DR-03 | "Saved in this browser" notice | Browser localStorage stands in for the database | Simulated | TC-33 |
| 25 | Available worldwide / jurisdiction | NFR-03, IR-01, C-02 | "For advocates in India" tagline | Built for U.S. attorneys (U.S. courts, forms, filing portals, references, exams). Lawyers licensed in other countries can still register (country list, international phone numbers) | Implemented (adapted; see decision record) | TC-01, TC-02 |
| 26 | Real lawyer verification / secure accounts | FR-06, Q-02 | — | Needs a server and each country's bar / licensing data | Deferred | — |
| 27 | Shared data between users | Q-04 | — | Needs a server database | Deferred | — |
