# Vidhitack “Advocate Diary”

ISM 3113 Systems Analysis & Design: final project, **Group 11**.

A browser-based case workspace for advocates in India. Lawyers keep a diary of their cases (log book, hearing calendar, reminders and documents), go to the official e-filing portals, download model forms, look up landmark judgments and the main acts, read news and blogs, and send feedback. An administrator keeps the shared content up to date and can add court notices and log updates to any case.

- **Live site:** https://dianabrodriguez.github.io/Advocate-Diary-Group-11/ *(confirm after enabling GitHub Pages)*
- **Repository:** https://github.com/dianabrodriguez/Advocate-Diary-Group-11

## How to try it

1. Open the live site. The home page and **News & blogs** are public, so no sign-in is needed.
2. Click **Sign in**, then **Fill lawyer** or **Fill admin**:

| Role | Email | Password |
|---|---|---|
| Lawyer | `demo.lawyer@example.com` | `Demo@123` |
| Admin | `demo.admin@example.com` | `Admin@123` |

These are fake demo accounts. You can also **Register** a new lawyer account. Enrollment numbers use the format `STATE/NUMBER/YEAR`, for example `K/777/2020`.

3. To demonstrate auto-logout, open **Privacy & settings** and set the timeout to **1 minute**.
4. **Privacy & settings → Reset to sample data** restores the original demo data.

## Features

| Area | What it does |
|---|---|
| Register / Login / Logout | Registration with simulated lawyer verification. Login shows success or error messages. Logout asks for confirmation. Auto-logout after inactivity, with a 30-second warning. |
| Overview | Open cases, hearings in the next 14 days, pending and overdue reminders, recent log entries. |
| My cases | Add a case (Civil/Criminal, then category, then details), edit, delete with confirmation, search, filter by type and status, sort. |
| Case detail | Log book entries, document upload and download, reminders (mark done or delete), share a summary. |
| Log book | Every log entry across your cases, with search and a case filter. Admins can add updates to any case. |
| Calendar | Month view of hearings, reminders and court notices. Admins can add court notices. |
| File online | Links to official e-filing and case-status portals. Asks for confirmation before leaving the site. |
| Model forms | Preview and download templates (.txt). |
| Quick references / E-books | Searchable landmark judgments. Summaries of the main acts with links to India Code. |
| Judicial exams | Information on the AIBE and the judicial service exams. |
| Feedback | Validated form with a rating. Lawyers see their own feedback and its status. |
| Admin panel | Add, edit and delete news, model forms, filing links, references, e-books and exams. Read feedback and mark it reviewed. View all cases and lawyers. |
| Auto-save | Case, log book and feedback forms save a draft while you type and restore it if the page is closed or reloaded. |
| Global search | Searches cases, references and forms from the top bar (Ctrl/⌘ K). |

## Data, simulations and limitations

- **Storage:** all data is kept in this browser's `localStorage`. The deployment diagram calls for a MySQL server, which GitHub Pages cannot run. Data is **not shared** between browsers, devices or users.
- **Sign-in is simulated.** Passwords are SHA-256 hashed in the browser, but this is not secure authentication.
- **Lawyer verification is simulated.** Only the format of the enrollment number is checked (`STATE/NUMBER/YEAR`, year 1961 to the current year). No Bar Council database is contacted.
- **Sharing a case** copies a text summary to the clipboard. Nothing is sent to anyone.
- **File online** only links to the official portals. Nothing is submitted.
- **Documents:** files over 1.5 MB are saved by name only, because browser storage is limited to about 5 MB. Files over 5 MB and program files (.exe, .bat, .js …) are rejected.
- **Content:** news, blogs, references, forms and exam information are sample content written for the class demo. They are not legal advice.
- **Scope:** India only. See the decision record for how this was reconciled with the interview's "worldwide" requirement.

## Project structure

```
index.html          page shell (header, sidebar, top bar)
css/styles.css      all styles, responsive breakpoints at 900px and 600px
js/data.js          localStorage data layer and sample data (shared)
js/app.js           router, helpers, auth, auto-logout, overview, home, news, privacy (Person 1)
js/cases.js         cases, case detail, documents, reminders, log book, calendar   (Person 2)
js/resources.js     file online, forms, references, e-books, exams, feedback, admin (Person 3)
docs/               traceability map, decision record, test notes, GenAI log
```

## Run locally

Open `index.html` in a browser, or use the VS Code **Live Server** extension. No build step and no external libraries are needed.

## Deploy

Settings → Pages → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → Save. After a minute or two, open the URL shown there in a private window.

## Source materials

- Case problem statement and UML diagrams: Group 11, ISM 3113 Assignment 9 (use case, activity 11.2, sequence 11.3/11.4, state 11.5, class 11.6, component 11.7, deployment 11.8)
- Interview specification: Group 6, Requirements Interview, v1.0, 09/19/26
- Prototype: Group 6, https://andradechristopher.github.io/Vidhitack/
