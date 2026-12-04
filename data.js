/* =====================================================================
   Advocate Diary — data layer and sample data            (shared file)
   ---------------------------------------------------------------------
   GitHub Pages only hosts static files, so this browser's localStorage
   stands in for the MySQL data store shown in the deployment diagram
   (UML 11.8). Data is saved per browser and is NOT shared between users
   or devices. Field names follow the class diagram (UML 11.6):
   Lawyer(ID, name, address, phone, email, password) and
   Case(caseID, caseNum, caseDate, caseType).
   All people, cases and clients below are fictional sample data.
   ===================================================================== */
(function () {
  'use strict';

  const PREFIX = 'advdiary.v5.'; // bump when the sample data changes

  // Local-time YYYY-MM-DD (avoids UTC date shifts late in the evening)
  function iso(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  function daysFromNow(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return iso(d);
  }

  const SEED = {
    // ---- Actors: Lawyer and Admin (UML use case diagram) ----
    users: [
      {
        id: 'L-1001', role: 'lawyer', name: 'Sarah Mitchell',
        address: '400 N Tampa St, Tampa, FL', phone: '+1 813 555 0101',
        email: 'demo.lawyer@example.com', country: 'United States', enrollment: 'FL-0987654',
        verified: true, demoPassword: 'Demo@123', createdAt: daysFromNow(-200)
      },
      {
        id: 'L-1002', role: 'lawyer', name: 'David Kim',
        address: 'Orange Ave, Orlando, FL', phone: '+1 407 555 0102',
        email: 'david.kim@example.com', country: 'United States', enrollment: 'FL-0456789',
        verified: true, demoPassword: 'Demo@123', createdAt: daysFromNow(-90)
      },
      {
        id: 'L-1003', role: 'lawyer', name: 'Maria Lopez',
        address: 'Brickell Ave, Miami, FL', phone: '+1 305 555 0142',
        email: 'maria.lopez@example.com', country: 'United States', enrollment: 'FL-0123456',
        verified: true, demoPassword: 'Demo@123', createdAt: daysFromNow(-20)
      },
      {
        id: 'A-0001', role: 'admin', name: 'Site Administrator',
        address: '—', phone: '—', email: 'demo.admin@example.com',
        country: 'United States', enrollment: '', verified: true, demoPassword: 'Admin@123',
        createdAt: daysFromNow(-365)
      }
    ],

    // ---- Case class (fictional parties; real court names) ----
    cases: [
      { caseId: 'C-1001', lawyerId: 'L-1001', caseNum: '26-CA-001245', caseType: 'Civil', subType: 'Property',
        title: 'Harris v. Bayview Homes LLC', client: 'R. Harris', court: 'Circuit Court, Hillsborough County, FL',
        caseDate: daysFromNow(-120), nextHearing: daysFromNow(3), status: 'Open',
        notes: 'Builder missed the closing date on a new home. Seeking specific performance and damages.' },
      { caseId: 'C-1002', lawyerId: 'L-1001', caseNum: '26-CF-003318', caseType: 'Criminal', subType: 'Pretrial release',
        title: 'State of Florida v. Marcus Reed', client: 'Marcus Reed', court: 'Circuit Court, Hillsborough County, FL',
        caseDate: daysFromNow(-30), nextHearing: daysFromNow(1), status: 'Open',
        notes: 'Motion to reduce bond. Need proof of employment and residence from the family.' },
      { caseId: 'C-1003', lawyerId: 'L-1001', caseNum: '8:26-cv-00412', caseType: 'Civil', subType: 'Contract',
        title: 'Sunrise Traders Inc. v. Gulf Coast Logistics LLC', client: 'Sunrise Traders Inc.', court: 'U.S. District Court, Middle District of Florida (Tampa)',
        caseDate: daysFromNow(-75), nextHearing: daysFromNow(9), status: 'Open',
        notes: 'Breach of a supply contract and unpaid invoices.' },
      { caseId: 'C-1004', lawyerId: 'L-1001', caseNum: '26-DR-000877', caseType: 'Civil', subType: 'Family',
        title: 'In re: Marriage of Turner', client: 'S. Turner', court: 'Circuit Court, Family Division, Hillsborough County, FL',
        caseDate: daysFromNow(-50), nextHearing: daysFromNow(16), status: 'Open',
        notes: 'Dissolution of marriage with a parenting plan. Mediation scheduled.' },
      { caseId: 'C-1005', lawyerId: 'L-1001', caseNum: '8:25-cr-00219', caseType: 'Criminal', subType: 'Fraud',
        title: 'United States v. Daniel Cole', client: 'Daniel Cole', court: 'U.S. District Court, Middle District of Florida (Tampa)',
        caseDate: daysFromNow(-260), nextHearing: daysFromNow(23), status: 'Open',
        notes: 'Wire fraud charge. Reviewing discovery.' },
      { caseId: 'C-1006', lawyerId: 'L-1001', caseNum: '25-SC-004410', caseType: 'Civil', subType: 'Consumer',
        title: 'Nguyen v. QuickMart Stores Inc.', client: 'K. Nguyen', court: 'County Court, Small Claims, Hillsborough County, FL',
        caseDate: daysFromNow(-330), nextHearing: '', status: 'Disposed',
        notes: 'Refund and court costs awarded. File closed.' },
      { caseId: 'C-2001', lawyerId: 'L-1002', caseNum: '6:26-cv-00881', caseType: 'Civil', subType: 'Civil rights',
        title: 'Ortiz v. City of Orlando', client: 'A. Ortiz', court: 'U.S. District Court, Middle District of Florida (Orlando)',
        caseDate: daysFromNow(-40), nextHearing: daysFromNow(6), status: 'Open',
        notes: 'Challenge to a code-enforcement demolition order.' },
      { caseId: 'C-3001', lawyerId: 'L-1003', caseNum: '2026-004512-CA-01', caseType: 'Civil', subType: 'Contract',
        title: 'Rivera v. Bayside Supply LLC', client: 'J. Rivera', court: 'Circuit Court, Miami-Dade County, FL',
        caseDate: daysFromNow(-15), nextHearing: daysFromNow(12), status: 'Open',
        notes: 'Breach of a supply agreement.' }
    ],

    // ---- Log book (UML: View case details and logs / Update logs) ----
    logs: [
      { id: 'LG-1', caseId: 'C-1002', date: daysFromNow(-6), author: 'Sarah Mitchell',
        entry: 'Filed motion to reduce bond. The State asked for time to respond; hearing set.' },
      { id: 'LG-2', caseId: 'C-1001', date: daysFromNow(-14), author: 'Sarah Mitchell',
        entry: 'Defendant filed its answer and affirmative defenses. Need to prepare a reply.' },
      { id: 'LG-3', caseId: 'C-1003', date: daysFromNow(-20), author: 'Sarah Mitchell',
        entry: 'Case management report filed. Court entered a scheduling order.' },
      { id: 'LG-4', caseId: 'C-1005', date: daysFromNow(-3), author: 'Site Administrator',
        entry: 'Court notice: the next hearing has moved to a different courtroom.' },
      { id: 'LG-5', caseId: 'C-1004', date: daysFromNow(-1), author: 'Sarah Mitchell',
        entry: 'Client meeting. Collected school records for the parenting plan.' }
    ],

    // ---- Reminders (UML: Set reminders) ----
    reminders: [
      { id: 'R-1', caseId: 'C-1002', date: daysFromNow(0), time: '17:00', text: 'Call client\'s family about proof of employment', done: false },
      { id: 'R-2', caseId: 'C-1001', date: daysFromNow(5), time: '10:00', text: 'Draft reply to affirmative defenses', done: false },
      { id: 'R-3', caseId: 'C-1003', date: daysFromNow(-2), time: '09:30', text: 'Send invoice copies to opposing counsel', done: true }
    ],

    // ---- Documents (UML: Upload documents). Sample rows are metadata only. ----
    documents: [
      { id: 'D-1', caseId: 'C-1001', name: 'Purchase_agreement.pdf', type: 'application/pdf', size: 245760, uploadedAt: daysFromNow(-100), dataUrl: null, sample: true },
      { id: 'D-2', caseId: 'C-1002', name: 'Arrest_affidavit.pdf', type: 'application/pdf', size: 118000, uploadedAt: daysFromNow(-29), dataUrl: null, sample: true },
      { id: 'D-3', caseId: 'C-1003', name: 'Invoices_2025.xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 52000, uploadedAt: daysFromNow(-70), dataUrl: null, sample: true }
    ],

    // ---- Calendar entries added by the Admin (UML: Update calendar) ----
    events: [
      { id: 'E-1', caseId: 'C-1005', date: daysFromNow(23), title: 'Hearing moved to Courtroom 12', createdBy: 'Site Administrator' }
    ],

    // ---- News & blogs (UML: View blogs and news updates) — sample content ----
    news: [
      { id: 'N-1', kind: 'News', date: daysFromNow(-2), author: 'Advocate Diary team',
        title: 'The NextGen bar exam has launched',
        summary: 'The NCBE\'s new NextGen Uniform Bar Exam was given for the first time in July 2026 in 10 jurisdictions.',
        body: 'More jurisdictions will switch to the NextGen exam at each administration through July 2028, and the legacy UBE ends after February 2028. Florida plans to adopt NextGen, with a Florida law component, starting in July 2028. See the Bar & judicial exams page for links. (Sample content written for this class demonstration.)' },
      { id: 'N-2', kind: 'News', date: daysFromNow(-9), author: 'Advocate Diary team',
        title: 'Federal rule amendments take effect on December 1',
        summary: 'Amendments to the federal rules of procedure and evidence usually take effect on December 1 each year.',
        body: 'Check uscourts.gov for any amendments to the Federal Rules of Civil Procedure, Criminal Procedure and Evidence before relying on a rule. (Sample content written for this class demonstration.)' },
      { id: 'N-3', kind: 'Blog', date: daysFromNow(-15), author: 'Sarah Mitchell',
        title: 'Five habits for a well-kept case diary',
        summary: 'Write the log entry the same day, always note the next date, and keep one folder per case.',
        body: '1. Write the log entry the same day as the hearing. 2. Always record the next court date and what is due. 3. Keep one folder per case with every document. 4. Set a reminder two days before each deadline. 5. Review your week every Friday. (Sample blog post written for this class demonstration.)' },
      { id: 'N-4', kind: 'Blog', date: daysFromNow(-30), author: 'Advocate Diary team',
        title: 'Planning for the MPRE',
        summary: 'Most U.S. jurisdictions require the MPRE for admission. Many students take it during law school.',
        body: 'Start with the ABA Model Rules of Professional Conduct, then practise with past questions. Check your state\'s required passing score. (Sample blog post written for this class demonstration.)' }
    ],

    // ---- Model forms (UML: Download model forms) — demonstration templates ----
    forms: [
      { id: 'F-1', name: 'Notice of appearance', category: 'General',
        description: 'Tells the court and the parties which attorney represents a client.',
        body: 'IN THE ____________________ COURT\nIN AND FOR ____________________ COUNTY, ____________________\n\nCase No.: ____________________\n\n____________________, Plaintiff,\nv.\n____________________, Defendant.\n\nNOTICE OF APPEARANCE\n\nThe undersigned attorney gives notice of appearance as counsel for ____________________ and asks that all future pleadings, notices and correspondence be served on the undersigned.\n\nCERTIFICATE OF SERVICE\nI certify that a copy of this notice was served on all counsel of record on ____________ (date).\n\n______________________________\nAttorney name, Bar No. __________\nAddress, phone, email\n\n[Demonstration template — check the court\'s local rules before use.]' },
      { id: 'F-2', name: 'Civil complaint (outline)', category: 'Civil',
        description: 'Outline of a complaint that starts a civil lawsuit.',
        body: 'IN THE ____________________ COURT\n\nCase No.: ____________________\n\n____________________, Plaintiff,\nv.\n____________________, Defendant.\n\nCOMPLAINT\n\nPlaintiff sues Defendant and alleges:\n\nJURISDICTION AND VENUE\n1. ____________________\n\nPARTIES\n2. ____________________\n\nGENERAL ALLEGATIONS\n3. ____________________\n\nCOUNT I — ____________________ (e.g. Breach of Contract)\n4. ____________________\n\nWHEREFORE, Plaintiff demands judgment against Defendant for ____________________, costs, and any other relief the Court finds just.\n\nDEMAND FOR JURY TRIAL (if applicable)\n\n______________________________\nAttorney for Plaintiff, Bar No. __________\n\n[Demonstration outline — follow the applicable rules of civil procedure.]' },
      { id: 'F-3', name: 'Motion to dismiss (outline)', category: 'Civil',
        description: 'Outline of a motion asking the court to dismiss a complaint.',
        body: 'IN THE ____________________ COURT\n\nCase No.: ____________________\n\n____________________, Plaintiff,\nv.\n____________________, Defendant.\n\nDEFENDANT\'S MOTION TO DISMISS\n\nDefendant moves to dismiss the Complaint and states:\n\n1. Background: ____________________\n2. Legal standard: ____________________ (e.g. failure to state a claim)\n3. Argument: ____________________\n\nWHEREFORE, Defendant asks the Court to dismiss the Complaint.\n\nCERTIFICATE OF SERVICE\n______________________________\nAttorney for Defendant, Bar No. __________\n\n[Demonstration outline — cite the correct rule for your court.]' },
      { id: 'F-4', name: 'Affidavit', category: 'General',
        description: 'A sworn written statement of facts with a notary section.',
        body: 'AFFIDAVIT OF ____________________\n\nSTATE OF ____________________\nCOUNTY OF ____________________\n\nBefore me, the undersigned authority, personally appeared ____________________, who, being first duly sworn, states:\n\n1. I am over 18 years of age and have personal knowledge of the facts stated here.\n2. ____________________\n3. ____________________\n\nFURTHER AFFIANT SAYETH NAUGHT.\n\n______________________________\nAffiant\n\nSworn to (or affirmed) and subscribed before me on ____________ by ____________________.\n\n______________________________\nNotary Public\n\n[Demonstration template — notary wording varies by state.]' },
      { id: 'F-5', name: 'Demand letter', category: 'Civil',
        description: 'A letter asking for payment or action before a lawsuit is filed.',
        body: '____________ (date)\n\nVIA EMAIL AND CERTIFIED MAIL\n\n____________________\n____________________\n\nRe: ____________________\n\nDear ____________________:\n\nThis firm represents ____________________ regarding ____________________.\n\n1. ____________________\n2. ____________________\n\nWe demand that you ____________________ within ____ days of the date of this letter. If you do not, our client may pursue all available legal remedies without further notice.\n\nSincerely,\n\n______________________________\nAttorney\n\n[Demonstration template.]' },
      { id: 'F-6', name: 'Motion to continue', category: 'Criminal',
        description: 'Asks the court to move a hearing or trial to a later date.',
        body: 'IN THE ____________________ COURT\n\nCase No.: ____________________\n\nSTATE OF ____________________ / UNITED STATES OF AMERICA\nv.\n____________________, Defendant.\n\nDEFENDANT\'S MOTION TO CONTINUE\n\nDefendant, through counsel, moves to continue the ____________ (hearing/trial) currently set for ____________ and states:\n\n1. Reason for the request: ____________________\n2. The prosecution ☐ agrees ☐ objects ☐ has not responded.\n3. This motion is made in good faith and not for delay.\n\n______________________________\nAttorney for Defendant, Bar No. __________\n\n[Demonstration outline — check speedy-trial rules before filing.]' }
    ],

    // ---- Filing online links (UML: Filing online → Display links → Redirect) ----
    links: [
      { id: 'K-1', name: 'Florida Courts E-Filing Portal', url: 'https://www.myflcourtaccess.com/',
        description: 'Statewide portal for filing documents with Florida trial and appellate courts.' },
      { id: 'K-2', name: 'Federal court e-filing (CM/ECF)', url: 'https://www.uscourts.gov/court-records/electronic-filing-cmecf',
        description: 'How attorneys file pleadings and motions electronically in federal courts.' },
      { id: 'K-3', name: 'PACER: federal court records', url: 'https://pacer.uscourts.gov/',
        description: 'Search and view federal case dockets and documents.' },
      { id: 'K-4', name: 'Supreme Court of the United States e-filing', url: 'https://www.supremecourt.gov/filingandrules/electronicfiling.aspx',
        description: 'Electronic filing for cases before the U.S. Supreme Court.' },
      { id: 'K-5', name: 'Hillsborough County Clerk of Court', url: 'https://www.hillsclerk.com/',
        description: 'Court records search and e-filing information for Hillsborough County (Tampa).' }
    ],

    // ---- Quick references (UML: Reference → Quick references) — United States ----
    references: [
      { id: 'Q-1', title: 'Marbury v. Madison', year: 1803, court: 'Supreme Court of the United States', category: 'Constitutional',
        tags: 'judicial review, Article III, separation of powers',
        summary: 'Established judicial review: federal courts can strike down laws that conflict with the Constitution.' },
      { id: 'Q-2', title: 'Brown v. Board of Education', year: 1954, court: 'Supreme Court of the United States', category: 'Constitutional',
        tags: 'equal protection, Fourteenth Amendment, school segregation',
        summary: 'Held that racial segregation in public schools violates the Equal Protection Clause of the Fourteenth Amendment.' },
      { id: 'Q-3', title: 'Obergefell v. Hodges', year: 2015, court: 'Supreme Court of the United States', category: 'Family',
        tags: 'marriage, due process, equal protection',
        summary: 'Held that the Fourteenth Amendment requires states to license and recognise marriages between two people of the same sex.' },
      { id: 'Q-4', title: 'Gideon v. Wainwright', year: 1963, court: 'Supreme Court of the United States', category: 'Criminal',
        tags: 'right to counsel, Sixth Amendment, public defender',
        summary: 'States must provide a lawyer to criminal defendants charged with felonies who cannot afford one.' },
      { id: 'Q-5', title: 'Miranda v. Arizona', year: 1966, court: 'Supreme Court of the United States', category: 'Criminal',
        tags: 'arrest, interrogation, Fifth Amendment, warnings',
        summary: 'Police must warn suspects in custody of their right to remain silent and their right to a lawyer before questioning.' },
      { id: 'Q-6', title: 'Mapp v. Ohio', year: 1961, court: 'Supreme Court of the United States', category: 'Criminal',
        tags: 'exclusionary rule, search and seizure, Fourth Amendment',
        summary: 'Evidence obtained through an unconstitutional search cannot be used in state criminal trials.' },
      { id: 'Q-7', title: 'Terry v. Ohio', year: 1968, court: 'Supreme Court of the United States', category: 'Criminal',
        tags: 'stop and frisk, reasonable suspicion, arrest',
        summary: 'Police may briefly stop and pat down a person when they have reasonable suspicion of crime and danger.' },
      { id: 'Q-8', title: 'International Shoe Co. v. Washington', year: 1945, court: 'Supreme Court of the United States', category: 'Civil',
        tags: 'personal jurisdiction, minimum contacts, civil procedure',
        summary: 'A court may hear a case against an out-of-state defendant that has minimum contacts with the forum state.' },
      { id: 'Q-9', title: 'Erie Railroad Co. v. Tompkins', year: 1938, court: 'Supreme Court of the United States', category: 'Civil',
        tags: 'diversity jurisdiction, state law, federal courts',
        summary: 'Federal courts hearing diversity cases must apply state substantive law.' },
      { id: 'Q-10', title: 'Celotex Corp. v. Catrett', year: 1986, court: 'Supreme Court of the United States', category: 'Civil',
        tags: 'summary judgment, burden of proof, Rule 56',
        summary: 'A party moving for summary judgment can succeed by showing the other side lacks evidence for an essential element of its case.' },
      { id: 'Q-11', title: 'Palsgraf v. Long Island Railroad Co.', year: 1928, court: 'New York Court of Appeals', category: 'Civil',
        tags: 'negligence, duty, foreseeability, torts',
        summary: 'A defendant owes a duty of care only to those within the zone of foreseeable risk.' }
    ],

    // ---- E-books (UML: Reference → Books) — United States ----
    books: [
      { id: 'B-1', title: 'The Constitution of the United States', year: 1787, category: 'Constitutional',
        summary: 'The supreme law of the United States: the structure of the federal government and the rights of the people.',
        url: 'https://www.archives.gov/founding-docs/constitution-transcript',
        parts: ['Article I: Congress and its powers', 'Article II: the President', 'Article III: the federal courts and judicial power', 'Article VI: the Supremacy Clause', 'Bill of Rights: the first ten amendments, ratified in 1791 (speech, search and seizure, self-incrimination, right to counsel, jury trial)', 'Fourteenth Amendment (1868): due process and equal protection applied to the states'] },
      { id: 'B-2', title: 'Federal Rules of Civil Procedure', year: 1938, category: 'Civil',
        summary: 'The rules for civil lawsuits in the United States district courts.',
        url: 'https://www.law.cornell.edu/rules/frcp',
        parts: ['Rule 8: general rules of pleading', 'Rule 12: defenses and objections, including motion to dismiss for failure to state a claim (12(b)(6))', 'Rule 23: class actions', 'Rule 26: duty to disclose and the scope of discovery', 'Rule 56: summary judgment', 'Rule 65: injunctions and restraining orders'] },
      { id: 'B-3', title: 'Federal Rules of Criminal Procedure', year: 1946, category: 'Criminal',
        summary: 'The rules for criminal cases in the United States district courts.',
        url: 'https://www.law.cornell.edu/rules/frcrmp',
        parts: ['Rule 5: initial appearance', 'Rule 11: pleas, including plea agreements', 'Rule 16: discovery and inspection', 'Rule 29: motion for a judgment of acquittal', 'Rule 32: sentencing and judgment'] },
      { id: 'B-4', title: 'Federal Rules of Evidence', year: 1975, category: 'Civil',
        summary: 'The rules on what evidence may be admitted in federal court, used as a model by most states.',
        url: 'https://www.law.cornell.edu/rules/fre',
        parts: ['Rule 401: test for relevant evidence', 'Rule 403: excluding relevant evidence for prejudice or confusion', 'Rule 404: character evidence', 'Rule 702: testimony by expert witnesses', 'Rules 801–807: hearsay and its exceptions'] },
      { id: 'B-5', title: 'Title 18, United States Code: Crimes and Criminal Procedure', year: 1948, category: 'Criminal',
        summary: 'The main body of federal criminal law.',
        url: 'https://uscode.house.gov/',
        parts: ['Part I: crimes, arranged by subject', 'Part II: criminal procedure', '§ 1341 and § 1343: mail fraud and wire fraud', 'Part III: prisons and prisoners'] },
      { id: 'B-6', title: 'Uniform Commercial Code', year: 1952, category: 'Civil',
        summary: 'A model code for commercial transactions, adopted in some form by every state.',
        url: 'https://www.law.cornell.edu/ucc',
        parts: ['Article 1: general provisions, including the duty of good faith', 'Article 2: sales of goods', 'Article 3: negotiable instruments such as checks and notes', 'Article 9: secured transactions'] }
    ],

    // ---- Judicial and bar exams (problem statement) — United States ----
    exams: [
      { id: 'X-1', name: 'NextGen Uniform Bar Examination (NextGen UBE)', conductedBy: 'National Conference of Bar Examiners (NCBE), administered by each state',
        about: 'The new bar exam that is replacing the legacy UBE. It was first given in July 2026 in 10 jurisdictions, and more jurisdictions switch at each administration through July 2028. Scores can transfer between participating jurisdictions.',
        eligibility: 'Set by each state, usually a J.D. from an ABA-accredited law school. Check your state bar examiners for which exam you will take.',
        url: 'https://www.ncbex.org/nextgen-ube' },
      { id: 'X-2', name: 'Uniform Bar Examination (UBE, legacy)', conductedBy: 'National Conference of Bar Examiners (NCBE), administered by each state',
        about: 'A two-day exam with the Multistate Bar Examination (MBE), Multistate Essay Examination (MEE) and Multistate Performance Test (MPT). It is being phased out; the last administration is February 2028.',
        eligibility: 'Set by each state. Scores can transfer to other UBE jurisdictions within time limits.',
        url: 'https://www.ncbex.org/exams/ube' },
      { id: 'X-3', name: 'Multistate Professional Responsibility Examination (MPRE)', conductedBy: 'National Conference of Bar Examiners (NCBE)',
        about: 'A multiple-choice exam on the rules of professional conduct for lawyers, taken separately from the bar exam.',
        eligibility: 'Required for admission in most U.S. jurisdictions. Many students take it during law school.',
        url: 'https://www.ncbex.org/exams/mpre' },
      { id: 'X-4', name: 'Florida Bar Examination', conductedBy: 'Florida Board of Bar Examiners',
        about: 'A two-day exam: one day on Florida law and one day of the Multistate Bar Examination (MBE). Florida will switch to the NextGen exam with a Florida law component starting July 2028.',
        eligibility: 'See the Florida Board of Bar Examiners for education, character and fitness requirements.',
        url: 'https://www.floridabarexam.org/' },
      { id: 'X-5', name: 'Becoming a judge in the U.S.', conductedBy: 'Federal and state governments',
        about: 'There is no national judicial exam. Federal judges are nominated by the President and confirmed by the Senate. State judges are elected or appointed, depending on the state.',
        eligibility: 'Usually several years of experience as a licensed attorney. Requirements are set by each state or by federal law.',
        url: '' }
    ],

    // ---- Feedback (UML: Feedback → Add feedback) ----
    feedback: [
      { id: 'FB-1', userId: 'L-1002', name: 'David Kim', rating: 4, category: 'Suggestion',
        message: 'Would like reminders to show on the overview page as well.', date: daysFromNow(-8), status: 'Reviewed' }
    ]
  };

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  const Store = {
    iso,
    daysFromNow,
    keys: Object.keys(SEED),

    /** Read a collection. Falls back to the sample data if storage is unavailable. */
    get(key) {
      try {
        const raw = localStorage.getItem(PREFIX + key);
        if (raw) return JSON.parse(raw);
      } catch (e) { console.warn('Storage read failed for', key, e); }
      return clone(SEED[key] || []);
    },

    /** Save a collection. Returns false if the browser refused (e.g. storage full). */
    set(key, value) {
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(value));
        return true;
      } catch (e) {
        console.warn('Storage write failed for', key, e);
        return false;
      }
    },

    /** First visit: copy the sample data into this browser and hash the demo passwords. */
    async init(hashFn) {
      try {
        if (localStorage.getItem(PREFIX + 'seeded')) return;
      } catch (e) { return; }
      for (const key of this.keys) {
        const value = clone(SEED[key]);
        if (key === 'users') {
          for (const u of value) {
            u.passwordHash = await hashFn(u.demoPassword);
            delete u.demoPassword;
          }
        }
        this.set(key, value);
      }
      localStorage.setItem(PREFIX + 'seeded', new Date().toISOString());
    },

    /** Erase everything this site saved and reload the sample data. */
    async reset(hashFn) {
      Object.keys(localStorage)
        .filter(k => k.startsWith(PREFIX) || k.startsWith('advdiary.draft.'))
        .forEach(k => localStorage.removeItem(k));
      await this.init(hashFn);
    },

    /** Everything stored, for the "export my data" button. */
    exportAll() {
      const out = {};
      this.keys.forEach(k => { out[k] = this.get(k); });
      out.users = out.users.map(({ passwordHash, ...rest }) => rest);
      return out;
    }
  };

  // Fake demo accounts shown on the sign-in page. Not real credentials.
  window.DEMO_ACCOUNTS = {
    lawyer: { email: 'demo.lawyer@example.com', password: 'Demo@123' },
    admin: { email: 'demo.admin@example.com', password: 'Admin@123' }
  };
  window.Store = Store;
})();
