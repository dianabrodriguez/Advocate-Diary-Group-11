# Prototype decision record: DRAFT

Prototype reviewed: Group 6, "Vidhitack — Advocate Diary", https://andradechristopher.github.io/Vidhitack/ (reviewed [date]).

> Draft. Edit the wording so it matches what your team actually decided, and add the date you reviewed the prototype.

| Decision | Prototype element | Final implementation | Rationale |
|---|---|---|---|
| **Retained** | Landing page: dark green theme (#17251f), "V" logo, "Your cases, in good order." headline, pull quote, tagline, and the "Advocate workspace / Welcome back" sign-in panel beside the hero; sidebar groups with a case count. | Kept the colours, logo, headline, quote, tagline and the sign-in panel in the same position on the home page, and the sidebar layout with case count. | Gives visible continuity with the customer's first view of the product. The sidebar already matched the main use cases and the interview's request for an intuitive dashboard. |
| **Retained** | "Case records are saved in this browser" notice + privacy link. | Kept as a demo banner on every page and a full Privacy & settings page. | Matches SR-03 and is the honest description of how a GitHub Pages site stores data. |
| **Adapted** | Email/password sign-in panel with no way to register. | Sign-in plus a **Register** page with lawyer verification (format check), demo-account buttons, and auto-logout. | The UML starts with Register → verify, and the interview requires lawyers-only access (BR-01) and auto-logout (SR-04). Verification is labeled as simulated because no Bar Council service is available. |
| **Adapted** | Placeholder sidebar items "Case library", "Digital diary", "Legal resources", "Legal updates". | Renamed to match the UML: Quick references, Log book, E-books, News & blogs. Added File online, Model forms and Judicial exams. | The case's use cases define scope. The prototype left out filing online, model forms and exams, which the case requires. |
| **Adapted** | Search field with ⌘K shortcut (non-functional). | Working global search across cases, references and forms (Ctrl/⌘ K). | Supports fast retrieval (NFR-01, BR-04). |
| **Not carried forward** | "CA Advocate India" placeholder user badge and an app shell visible before sign-in. | The workspace is only shown after sign-in. The badge shows the signed-in lawyer's name, country and licence number. | Showing a workspace before login conflicts with BR-02 (only authenticated lawyers may access the platform). |

## Conflicts between sources and how they were resolved

| Conflict | Sources | Resolution (design rule: case scope first) |
|---|---|---|
| Worldwide vs India | NFR-03 says "available worldwide"; C-02/A-03 and the problem statement are set in India | Worldwide access fits within the case's scope (it adds users without removing any case function), so the team honored NFR-03. Anyone licensed in any country can register. Each resource page is labeled with the country it covers (United States for references, e-books and exams; India for filing links and model forms). |
| MySQL server vs static hosting | Deployment diagram 11.8 vs GitHub Pages | localStorage simulation, clearly labeled. |
| Who uploads documents | Use case diagram links Upload documents near the Admin; activity diagram has the Lawyer upload | Lawyer uploads to their own case (activity diagram). Admin can view. |
| News before login | Interview lists news as a platform feature; use case/state diagram allow viewing blogs without logging in | News & blogs is public. Everything else needs sign-in. |
| Verification method | FR-06 / BR-01 require verification; Q-02 left the method open | Simulated format check of the bar / licence number for the selected country. Real verification deferred. |
