# Vidhitack “Advocate Diary”

ISM 3113 Systems Analysis & Design: final project, **Group 11**.

A browser-based case workspace for attorneys in the United States, with a focus on Florida. Attorneys keep a diary of their cases (log book, hearing calendar, reminders and documents), go to the official federal and Florida e-filing portals, download model forms, look up landmark U.S. cases and federal rules, read news and blogs, and send feedback. An administrator keeps the shared content up to date and can add court notices and log updates to any case. Lawyers licensed outside the U.S. can also register.

- **Live site:** https://dianabrodriguez.github.io/Advocate-Diary-Group-11/ *(confirm after enabling GitHub Pages)*
- **Repository:** https://github.com/dianabrodriguez/Advocate-Diary-Group-11

## How to try it

1. Open the live site. The home page and **News & blogs** are public, so no sign-in is needed.
2. In the sign-in panel on the home page, click **Fill lawyer** or **Fill admin**, then **Sign in**:

| Role | Email | Password |
|---|---|---|
| Lawyer | `demo.lawyer@example.com` | `Demo@123` |
| Admin | `demo.admin@example.com` | `Admin@123` |

These are fake demo accounts. You can also **Register** a new attorney account: choose the country where you are licensed (United States is first) and enter a bar number with at least one number, for example `FL-0555555`. Phone numbers need a country code, for example `+1 813 555 0199`.

3. To demonstrate auto-logout, open **Privacy & settings** and set the timeout to **1 minute**.
4. **Privacy & settings → Reset to sample data** restores the original demo data.

## Features

| Area | What it does |
|---|---|
| Register / Login / Logout | Registration with simulated lawyer verification. Login shows success or error messages. Logout asks for confirmation. Auto-logout after inactivity, with a 30-second warning. |
| Overview | Open cases, hearings in the next 14 days, pending and overdue reminders, recent log entries. |
| My cases | Add a case (Civil/Criminal, then category, then details), edit, delete with confirmation, search, filter by type and status, sort. |
| Case detail | Log book entries, document upload and download (lawyer or admin), reminders (mark done or delete), share a summary. |
| Log book | Every log entry across your cases, with search and a case filter. Admins can add updates to any case. |
| Calendar | Month view of hearings, reminders and court notices. Admins can add court notices. |
| File online | Links to the Florida Courts E-Filing Portal, federal CM/ECF, PACER, Supreme Court e-filing and the Hillsborough County Clerk. Asks for confirmation before leaving the site. |
| Model forms | Preview and download U.S. templates (.txt): notice of appearance, civil complaint, motion to dismiss, affidavit, demand letter, motion to continue. |
| Quick references / E-books | Searchable landmark U.S. court decisions. The U.S. Constitution, federal rules, Title 18 and the UCC, with summaries, key parts and links to the full text. |
| Bar & judicial exams | NextGen UBE, legacy UBE, MPRE, the Florida Bar exam, and how U.S. judges are chosen. |
| Feedback | Validated form with a rating. Lawyers see their own feedback and its status. |
| Admin panel | Add, edit and delete news, model forms, filing links, references, e-books and exams. Read feedback and mark it reviewed. View all cases and lawyers. |
| Auto-save | Case, log book and feedback forms save a draft while you type and restore it if the page is closed or reloaded. |
| Global search | Searches cases, references and forms from the top bar (Ctrl/⌘ K). |

## Data, simulations and limitations

- **Storage:** all data is kept in this browser's `localStorage`. The deployment diagram calls for a MySQL server, which GitHub Pages cannot run. Data is **not shared** between browsers, devices or users.
- **Sign-in is simulated.** Passwords are SHA-256 hashed in the browser, but this is not secure authentication.
- **Lawyer verification is simulated.** Only the format of the bar number is checked (3–30 letters and numbers, at least one number, no duplicates within the same country). No state bar database is contacted.
- **Sharing a case** copies a text summary to the clipboard. Nothing is sent to anyone.
- **File online** only links to the official portals. Nothing is submitted.
- **Documents:** files over 1.5 MB are saved by name only, because browser storage is limited to about 5 MB. Files over 5 MB and program files (.exe, .bat, .js …) are rejected.
- **Content:** news, blogs, references, forms and exam information are sample content written for the class demo. They are not legal advice.
- **Scope:** the case was written for India; the team adapted it to the United States (see the decision record). All case functions are kept. Sample cases use real Florida and federal court names with fictional parties.

## Project structure

All files sit in the repository root, so GitHub Pages serves them directly.

```
index.html          page shell (header, sidebar, top bar); loads the files below
styles.css          all styles; responsive breakpoints at 900px and 600px
data.js             localStorage data layer and sample data (shared)
app.js              router, helpers, sign-in/register, auto-logout, home, overview, news, privacy (Person 1)
cases.js            cases, case detail, documents, reminders, log book, calendar (Person 2)
resources.js        file online, forms, references, e-books, exams, feedback, admin panel (Person 3)
traceability.md     requirements traceability map
decision-record.md  prototype decision record
test-notes.md       test and limitation notes
ai-log.md           GenAI development log
```

## Run locally

Open `index.html` in a browser, or use the VS Code **Live Server** extension. No build step and no external libraries are needed.

## Deploy

Settings → Pages → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → Save. After a minute or two, open the URL shown there in a private window.

## Source materials

- Case problem statement and UML diagrams: Group 11, ISM 3113 Assignment 9 (use case, activity 11.2, sequence 11.3/11.4, state 11.5, class 11.6, component 11.7, deployment 11.8)
- Interview specification: Group 6, Requirements Interview, v1.0, 09/19/26
- Prototype: Group 6, https://andradechristopher.github.io/Vidhitack/
