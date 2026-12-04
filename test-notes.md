# Test and limitation notes

> Run each test yourselves on the **live GitHub Pages site** and fill in the last column with what you actually saw.
> Record the browser, the widths you used, the date and who tested.

Browser(s): __________   Widths: 1440 px desktop and 390 px phone (DevTools device toolbar)   Date: ________   Tester: ________

| ID | Scenario and action | Expected result | Observed result / Pass-Fail / fix |
|---|---|---|---|
| TC-01 | Register with phone `12`, no country and licence number `bad` | Three messages (phone, country, licence number), verification rejected, no account created | |
| TC-02 | Register as a U.S. attorney: phone `+1 813 555 0199`, bar number `FL-0555555` | "Verified (simulated)" steps, signed in, badge shows the bar number | |
| TC-03 | Sign in with the wrong password | "Email or password is incorrect.", password cleared | |
| TC-04 | Sign in with the demo lawyer | Overview opens with a welcome message | |
| TC-05 | Click Log out → Confirm | Returned to Sign in with a message | |
| TC-06 | Set auto-logout to 1 minute, wait | Warning at 30 s, then signed out with a message | |
| TC-07 | Open Overview | Counts, next 14 days and recent logs match the sample data | |
| TC-08 | Submit Add case with nothing filled in | Blocked, 7 fields highlighted with messages | |
| TC-09 | Add a Criminal → Pretrial release case with number `8:26-cr-00099` | Case detail opens. Case in My cases and on calendar | |
| TC-10 | Add a case with a filing date in the future, or a duplicate case number | Blocked with an explanation | |
| TC-11 | Edit a case and change the next hearing | Saved, calendar shows the new date | |
| TC-12 | Delete a case → Confirm | Removed from list, calendar and log book | |
| TC-13 | Upload a small PDF to a case | Listed and downloadable | |
| TC-14 | Upload a file over 5 MB or a .exe | Rejected with a message | |
| TC-15 | Set a reminder for a future date | Appears in the case, calendar and overview | |
| TC-16 | Set a reminder with a past date | Blocked: "Reminder date cannot be in the past." | |
| TC-17 | Add a log book entry under 5 characters, then a valid one | First blocked, second appears at the top | |
| TC-18 | As admin, add a court notice to a case | Lawyer sees it on their calendar | |
| TC-19 | File online → Open portal → Confirm | Official site opens in a new tab | |
| TC-20 | Preview and download the Notice of appearance | Preview shows, .txt downloads | |
| TC-21 | Search references for `arrest` | Terry v. Ohio and Miranda v. Arizona shown | |
| TC-22 | Search references for `zzzz` | "No references found" empty state | |
| TC-23 | Open E-books → Read the full official text | The official source (e.g. National Archives) opens in a new tab | |
| TC-24 | Open Bar & judicial exams | Five entries listed (NextGen UBE, UBE, MPRE, Florida Bar exam, becoming a judge) | |
| TC-25 | Signed out, open News & blogs; filter Blog | Posts visible without sign-in. Filter works | |
| TC-26 | Submit feedback with no rating | Blocked: "Choose a rating from 1 to 5." | |
| TC-27 | Submit valid feedback; as admin mark it reviewed | Appears in admin inbox. Status changes for the lawyer | |
| TC-28 | As admin, add a filing link with `http://bad` | Blocked: must start with https:// | |
| TC-29 | Share a case → Copy summary | Summary copied (or downloaded) with a message | |
| TC-30 | Type in Add case, reload the page, return | "We restored your unsaved draft." | |
| TC-31 | As a lawyer, open `#/admin` in the address bar | "That page is only for administrators." | |
| TC-32 | Repeat key pages at 390 px | Menu button opens sidebar. Nothing overflows | |
| TC-33 | Open the site in a different browser | Only sample data shown, so storage is per browser (expected limitation) | |
| TC-34 | As admin, upload a document to a lawyer's case | Listed with "By: Site Administrator" | |
| TC-35 | Open E-books → Key parts | List of key provisions expands | |
| TC-36 | Sign in from the panel on the home page | Overview opens | |

## Issues found and fixed during development
| Issue | Fix |
|---|---|
| (example) Calendar "court notice" dot rendered as a large oval because its class name clashed with the `.notice` style | Renamed the class to `court` |
| | |

## Known limitations / simulations
- Sign-in and lawyer verification are simulations. Not secure authentication.
- Data is stored in each browser's localStorage, not a shared database. It is not shared across devices or users.
- Files over 1.5 MB are saved by name only. The browser storage limit is about 5 MB in total.
- Sharing copies text to the clipboard. File online only links to external portals.
- News, references, forms and exam details are sample content.
