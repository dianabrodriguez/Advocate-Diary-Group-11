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

  const PREFIX = 'advdiary.v6.'; // bump when the sample data changes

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
        id: 'L-1001', role: 'lawyer', name: 'Adv. Priya Sharma',
        address: 'Saket, New Delhi', phone: '+91 98100 00001',
        email: 'demo.lawyer@example.com', country: 'India', enrollment: 'D/1234/2015',
        verified: true, demoPassword: 'Demo@123', createdAt: daysFromNow(-200)
      },
      {
        id: 'L-1002', role: 'lawyer', name: 'Adv. Rohan Iyer',
        address: 'Fort, Mumbai', phone: '+91 98200 00002',
        email: 'rohan.iyer@example.com', country: 'India', enrollment: 'MAH/5521/2019',
        verified: true, demoPassword: 'Demo@123', createdAt: daysFromNow(-90)
      },
      {
        id: 'L-1003', role: 'lawyer', name: 'Atty. Maria Lopez',
        address: 'Downtown, Tampa, FL', phone: '+1 813 555 0142',
        email: 'maria.lopez@example.com', country: 'United States', enrollment: 'FL-0123456',
        verified: true, demoPassword: 'Demo@123', createdAt: daysFromNow(-20)
      },
      {
        id: 'A-0001', role: 'admin', name: 'Site Administrator',
        address: '—', phone: '—', email: 'demo.admin@example.com',
        enrollment: '', verified: true, demoPassword: 'Admin@123',
        createdAt: daysFromNow(-365)
      }
    ],

    // ---- Case class ----
    cases: [
      { caseId: 'C-1001', lawyerId: 'L-1001', caseNum: 'CS(OS) 245/2026', caseType: 'Civil', subType: 'Property',
        title: 'Mehra v. Kapoor Builders', client: 'R. Mehra', court: 'Delhi High Court',
        caseDate: daysFromNow(-120), nextHearing: daysFromNow(3), status: 'Open',
        notes: 'Delay in handing over possession of flat. Seeking possession and compensation.' },
      { caseId: 'C-1002', lawyerId: 'L-1001', caseNum: 'BA 1187/2026', caseType: 'Criminal', subType: 'Bail',
        title: 'State v. Arjun Singh', client: 'Arjun Singh', court: 'Sessions Court, Saket',
        caseDate: daysFromNow(-30), nextHearing: daysFromNow(1), status: 'Open',
        notes: 'Regular bail application. Surety documents still needed from family.' },
      { caseId: 'C-1003', lawyerId: 'L-1001', caseNum: 'CM 77/2026', caseType: 'Civil', subType: 'Contract',
        title: 'Sunrise Traders v. Patel Logistics', client: 'Sunrise Traders Pvt. Ltd.', court: 'Commercial Court, Dwarka',
        caseDate: daysFromNow(-75), nextHearing: daysFromNow(9), status: 'Open',
        notes: 'Recovery of unpaid invoices under a supply contract.' },
      { caseId: 'C-1004', lawyerId: 'L-1001', caseNum: 'GP 52/2026', caseType: 'Civil', subType: 'Family',
        title: 'In re: Custody of minor (Verma)', client: 'S. Verma', court: 'Family Court, Saket',
        caseDate: daysFromNow(-50), nextHearing: daysFromNow(16), status: 'Open',
        notes: 'Guardianship petition. Mediation report awaited.' },
      { caseId: 'C-1005', lawyerId: 'L-1001', caseNum: 'CC 3321/2025', caseType: 'Criminal', subType: 'Cheque dishonour',
        title: 'Gupta v. Rao', client: 'M. Gupta', court: 'Metropolitan Magistrate, Patiala House',
        caseDate: daysFromNow(-260), nextHearing: daysFromNow(23), status: 'Open',
        notes: 'Complaint for a dishonoured cheque. Evidence stage.' },
      { caseId: 'C-1006', lawyerId: 'L-1001', caseNum: 'CC 410/2025', caseType: 'Civil', subType: 'Consumer',
        title: 'Iyer v. QuickMart', client: 'K. Iyer', court: 'District Consumer Commission, South Delhi',
        caseDate: daysFromNow(-330), nextHearing: '', status: 'Disposed',
        notes: 'Refund ordered with costs. File closed.' },
      { caseId: 'C-2001', lawyerId: 'L-1002', caseNum: 'WP 908/2026', caseType: 'Civil', subType: 'Writ',
        title: 'Joshi v. Municipal Corporation', client: 'A. Joshi', court: 'Bombay High Court',
        caseDate: daysFromNow(-40), nextHearing: daysFromNow(6), status: 'Open',
        notes: 'Challenge to demolition notice.' },
      { caseId: 'C-3001', lawyerId: 'L-1003', caseNum: '26-CA-004512', caseType: 'Civil', subType: 'Contract',
        title: 'Rivera v. Bayside Supply LLC', client: 'J. Rivera', court: 'Circuit Court, Hillsborough County',
        caseDate: daysFromNow(-15), nextHearing: daysFromNow(12), status: 'Open',
        notes: 'Breach of a supply agreement.' }
    ],

    // ---- Log book (UML: View case details and logs / Update logs) ----
    logs: [
      { id: 'LG-1', caseId: 'C-1002', date: daysFromNow(-6), author: 'Adv. Priya Sharma',
        entry: 'Filed bail application. Prosecution sought time for reply; next date given.' },
      { id: 'LG-2', caseId: 'C-1001', date: daysFromNow(-14), author: 'Adv. Priya Sharma',
        entry: 'Builder filed written statement. Need to prepare replication within 30 days.' },
      { id: 'LG-3', caseId: 'C-1003', date: daysFromNow(-20), author: 'Adv. Priya Sharma',
        entry: 'Pre-institution mediation failed. Suit admitted, summons issued.' },
      { id: 'LG-4', caseId: 'C-1005', date: daysFromNow(-3), author: 'Site Administrator',
        entry: 'Court notice: matter shifted to a different courtroom from next date.' },
      { id: 'LG-5', caseId: 'C-1004', date: daysFromNow(-1), author: 'Adv. Priya Sharma',
        entry: 'Client meeting. Collected school records for the custody file.' }
    ],

    // ---- Reminders (UML: Set reminders) ----
    reminders: [
      { id: 'R-1', caseId: 'C-1002', date: daysFromNow(0), time: '17:00', text: 'Call client family about surety documents', done: false },
      { id: 'R-2', caseId: 'C-1001', date: daysFromNow(5), time: '10:00', text: 'Draft replication', done: false },
      { id: 'R-3', caseId: 'C-1003', date: daysFromNow(-2), time: '09:30', text: 'Send invoice copies to court clerk', done: true }
    ],

    // ---- Documents (UML: Upload documents). Sample rows are metadata only. ----
    documents: [
      { id: 'D-1', caseId: 'C-1001', name: 'Sale_agreement_scan.pdf', type: 'application/pdf', size: 245760, uploadedAt: daysFromNow(-100), dataUrl: null, sample: true },
      { id: 'D-2', caseId: 'C-1002', name: 'FIR_copy.pdf', type: 'application/pdf', size: 118000, uploadedAt: daysFromNow(-29), dataUrl: null, sample: true },
      { id: 'D-3', caseId: 'C-1003', name: 'Invoices_2025.xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 52000, uploadedAt: daysFromNow(-70), dataUrl: null, sample: true }
    ],

    // ---- Calendar entries added by the Admin (UML: Update calendar) ----
    events: [
      { id: 'E-1', caseId: 'C-1005', date: daysFromNow(23), title: 'Courtroom changed to Court No. 12', createdBy: 'Site Administrator' }
    ],

    // ---- News & blogs (UML: View blogs and news updates) — sample content ----
    news: [
      { id: 'N-1', kind: 'News', date: daysFromNow(-2), author: 'Advocate Diary team',
        title: 'Reminder: the new criminal laws apply to offences from 1 July 2024',
        summary: 'The Bharatiya Nyaya Sanhita, Bharatiya Nagarik Suraksha Sanhita and Bharatiya Sakshya Adhiniyam replaced the IPC, CrPC and Evidence Act.',
        body: 'Offences committed on or after 1 July 2024 are dealt with under the BNS, BNSS and BSA. Older matters may still be governed by the earlier codes. Check the date of the offence before citing a section. (Sample content written for this class demonstration.)' },
      { id: 'N-2', kind: 'News', date: daysFromNow(-9), author: 'Advocate Diary team',
        title: 'More district courts are accepting e-filing',
        summary: 'E-filing through the eCourts portal continues to expand. Use the File online page for links.',
        body: 'Many district courts accept e-filing through the eCourts e-filing portal. Requirements differ by court, so check the court\'s own notice before filing. (Sample content written for this class demonstration.)' },
      { id: 'N-3', kind: 'Blog', date: daysFromNow(-15), author: 'Adv. Priya Sharma',
        title: 'Five habits for a well-kept case diary',
        summary: 'Write the log entry the same day, always note the next date, and keep one folder per case.',
        body: '1. Write the log entry the same day as the hearing. 2. Always record the next date and what is due. 3. Keep one folder per case with every document. 4. Set a reminder two days before each deadline. 5. Review your week every Friday. (Sample blog post written for this class demonstration.)' },
      { id: 'N-4', kind: 'Blog', date: daysFromNow(-30), author: 'Advocate Diary team',
        title: 'Getting ready for the judicial services exams',
        summary: 'A short guide to the exams listed on the Judicial exams page and how to plan your preparation.',
        body: 'Start with the bare acts, then move on to landmark judgments and past papers. Every state publishes its own syllabus and eligibility rules, so always read the official notification. (Sample blog post written for this class demonstration.)' }
    ],

    // ---- Model forms (UML: Download model forms) — demonstration templates ----
    forms: [
      { id: 'F-1', name: 'Vakalatnama', category: 'General',
        description: 'Authorises an advocate to appear and act for a client.',
        body: 'VAKALATNAMA\n\nIN THE COURT OF ____________________\n\nCase No. __________ of 20__\n\n__________________ ... Petitioner/Plaintiff\nVersus\n__________________ ... Respondent/Defendant\n\nI/We, __________________, do hereby appoint and retain __________________, Advocate, to appear, plead and act for me/us in the above matter.\n\nPlace: __________\nDate: __________\n\nSignature of client: __________\nAccepted by Advocate: __________ (Enrollment No. __________)\n\n[Demonstration template — check the court\'s current format before use.]' },
      { id: 'F-2', name: 'General affidavit', category: 'Civil',
        description: 'A sworn statement of facts, with verification.',
        body: 'AFFIDAVIT\n\nI, __________________, son/daughter/wife of __________________, aged ____ years, residing at __________________, do hereby solemnly affirm and state as under:\n\n1. That ____________________________________.\n2. That ____________________________________.\n\nDEPONENT\n\nVERIFICATION\nVerified at __________ on this ____ day of __________ 20__ that the contents of the above affidavit are true and correct to my knowledge and nothing material has been concealed.\n\nDEPONENT\n\n[Demonstration template — check the court\'s current format before use.]' },
      { id: 'F-3', name: 'Bail application (outline)', category: 'Criminal',
        description: 'Outline of an application for regular bail.',
        body: 'IN THE COURT OF ____________________\n\nBail Application No. ______ of 20__\nIn FIR No. ______ , P.S. __________\n\n__________________ ... Applicant\nVersus\nState ... Respondent\n\nAPPLICATION FOR GRANT OF REGULAR BAIL\n\n1. Facts of the case: __________\n2. Grounds for bail: __________\n3. The applicant undertakes to abide by all conditions imposed by this Hon\'ble Court.\n\nPRAYER\nIt is prayed that the applicant be released on bail.\n\nApplicant through Counsel\n\n[Demonstration outline — cite the correct provision of the BNSS/CrPC for the date of offence.]' },
      { id: 'F-4', name: 'Legal notice', category: 'Civil',
        description: 'Notice before filing a civil claim.',
        body: 'LEGAL NOTICE\n\nDate: __________\n\nTo,\n__________________\n__________________\n\nUnder instructions from my client __________________, I hereby serve you the following notice:\n\n1. __________________\n2. __________________\n\nYou are called upon to __________________ within ____ days of receipt of this notice, failing which my client will take appropriate legal action at your risk as to costs.\n\nAdvocate\n\n[Demonstration template.]' },
      { id: 'F-5', name: 'Caveat petition', category: 'Civil',
        description: 'Asks to be heard before any order is passed in a matter.',
        body: 'IN THE COURT OF ____________________\n\nCaveat No. ______ of 20__\n\n__________________ ... Caveator\n\nCAVEAT\n\nThe caveator above named prays that no order be passed in any suit/appeal/application that may be filed by __________________ in respect of __________________ without notice to the caveator.\n\nCaveator through Counsel\n\n[Demonstration template.]' }
    ],

    // ---- Filing online links (UML: Filing online → Display links → Redirect) ----
    links: [
      { id: 'K-1', name: 'eCourts e-Filing', url: 'https://efiling.ecourts.gov.in/',
        description: 'E-filing for High Courts and District Courts that accept online filing.' },
      { id: 'K-2', name: 'Supreme Court of India e-Filing', url: 'https://efiling.sci.gov.in/',
        description: 'Online filing for matters before the Supreme Court of India.' },
      { id: 'K-3', name: 'eCourts Services (case status)', url: 'https://services.ecourts.gov.in/',
        description: 'Check case status, cause lists and orders for district courts.' },
      { id: 'K-4', name: 'National Judicial Data Grid', url: 'https://njdg.ecourts.gov.in/',
        description: 'Statistics on pending and disposed cases across courts.' }
    ],

    // ---- Quick references (UML: Reference → Quick references) ----
    references: [
      { id: 'Q-1', title: 'Kesavananda Bharati v. State of Kerala', year: 1973, court: 'Supreme Court of India', category: 'Constitutional',
        tags: 'basic structure, amendment, Article 368',
        summary: 'Held that Parliament can amend the Constitution but cannot alter its basic structure.' },
      { id: 'Q-2', title: 'Maneka Gandhi v. Union of India', year: 1978, court: 'Supreme Court of India', category: 'Constitutional',
        tags: 'Article 21, personal liberty, passport',
        summary: 'Any procedure that takes away personal liberty under Article 21 must be just, fair and reasonable.' },
      { id: 'Q-3', title: 'K.S. Puttaswamy v. Union of India', year: 2017, court: 'Supreme Court of India', category: 'Constitutional',
        tags: 'privacy, Article 21, fundamental right',
        summary: 'Recognised the right to privacy as a fundamental right under the Constitution.' },
      { id: 'Q-4', title: 'D.K. Basu v. State of West Bengal', year: 1997, court: 'Supreme Court of India', category: 'Criminal',
        tags: 'arrest, custody, police guidelines',
        summary: 'Laid down safeguards that police must follow when arresting or detaining a person.' },
      { id: 'Q-5', title: 'Arnesh Kumar v. State of Bihar', year: 2014, court: 'Supreme Court of India', category: 'Criminal',
        tags: 'arrest, seven years, checklist',
        summary: 'Guidelines against routine arrest for offences punishable with up to seven years\' imprisonment.' },
      { id: 'Q-6', title: 'Lalita Kumari v. Government of Uttar Pradesh', year: 2013, court: 'Supreme Court of India', category: 'Criminal',
        tags: 'FIR, cognizable offence, registration',
        summary: 'Registration of an FIR is mandatory when the information discloses a cognizable offence.' },
      { id: 'Q-7', title: 'M.C. Mehta v. Union of India (Oleum gas leak)', year: 1987, court: 'Supreme Court of India', category: 'Civil',
        tags: 'absolute liability, tort, hazardous industry',
        summary: 'Introduced the rule of absolute liability for enterprises engaged in hazardous activities.' },
      { id: 'Q-8', title: 'Vishaka v. State of Rajasthan', year: 1997, court: 'Supreme Court of India', category: 'Constitutional',
        tags: 'workplace, harassment, guidelines',
        summary: 'Framed guidelines to prevent sexual harassment at the workplace until legislation was enacted.' },
      { id: 'Q-9', title: 'Shayara Bano v. Union of India', year: 2017, court: 'Supreme Court of India', category: 'Family',
        tags: 'triple talaq, personal law',
        summary: 'Held the practice of instant triple talaq to be unconstitutional.' }
    ],

    // ---- E-books (UML: Reference → Books) ----
    books: [
      { id: 'B-1', title: 'The Constitution of India', year: 1950, category: 'Constitutional',
        summary: 'The supreme law of India: fundamental rights, directive principles, and the structure of government.',
        url: 'https://www.indiacode.nic.in/',
        parts: ['Preamble: India as a sovereign, socialist, secular, democratic republic', 'Part III, Fundamental Rights (Articles 12–35), including equality (Art. 14) and life and personal liberty (Art. 21)', 'Article 32: the right to approach the Supreme Court to enforce fundamental rights', 'Part IV, Directive Principles of State Policy (Articles 36–51)', 'Part IVA, Fundamental Duties (Article 51A)', 'Article 226: High Courts\' power to issue writs', 'Article 368: procedure for amending the Constitution'] },
      { id: 'B-2', title: 'Bharatiya Nyaya Sanhita, 2023', year: 2023, category: 'Criminal',
        summary: 'Substantive criminal law that replaced the Indian Penal Code from 1 July 2024.',
        url: 'https://www.indiacode.nic.in/',
        parts: ['Replaced the Indian Penal Code, 1860 for offences committed on or after 1 July 2024', 'General explanations and exceptions (who can be held criminally liable)', 'Offences against the body, such as murder and hurt', 'Offences against property, such as theft, extortion and cheating', 'Adds offences such as organised crime and terrorist acts', 'Introduces community service as a form of punishment'] },
      { id: 'B-3', title: 'Bharatiya Nagarik Suraksha Sanhita, 2023', year: 2023, category: 'Criminal',
        summary: 'Criminal procedure law that replaced the Code of Criminal Procedure from 1 July 2024.',
        url: 'https://www.indiacode.nic.in/',
        parts: ['Replaced the Code of Criminal Procedure, 1973 from 1 July 2024', 'Registration of information and investigation, including Zero FIR and electronic FIR', 'Arrest, summons and warrants', 'Bail and bonds', 'Trial procedures and timelines for investigation and judgment', 'Wider use of electronic means and video conferencing'] },
      { id: 'B-4', title: 'Bharatiya Sakshya Adhiniyam, 2023', year: 2023, category: 'Criminal',
        summary: 'Law of evidence that replaced the Indian Evidence Act from 1 July 2024.',
        url: 'https://www.indiacode.nic.in/',
        parts: ['Replaced the Indian Evidence Act, 1872 from 1 July 2024', 'Relevancy of facts', 'Electronic and digital records treated as documents', 'Burden of proof', 'Examination of witnesses'] },
      { id: 'B-5', title: 'Code of Civil Procedure, 1908', year: 1908, category: 'Civil',
        summary: 'Procedure for civil suits, appeals and execution of decrees.',
        url: 'https://www.indiacode.nic.in/',
        parts: ['158 sections, plus the First Schedule of Orders and Rules', 'Section 9: civil courts try all suits of a civil nature unless barred', 'Section 10 (stay of suit) and Section 11 (res judicata)', 'Section 89: settlement of disputes outside court', 'Order VII: the plaint. Order VIII: the written statement', 'Order XXXIX: temporary injunctions'] },
      { id: 'B-6', title: 'Indian Contract Act, 1872', year: 1872, category: 'Civil',
        summary: 'General principles of contract law, including offer, acceptance, consideration and breach.',
        url: 'https://www.indiacode.nic.in/',
        parts: ['Section 2: definitions (proposal, acceptance, promise, consideration)', 'Section 10: which agreements are contracts', 'Sections 13–22: free consent (coercion, undue influence, fraud, misrepresentation, mistake)', 'Section 73: compensation for loss caused by breach', 'Indemnity and guarantee, bailment, and agency'] }
    ],

    // ---- Judicial exams (problem statement) ----
    exams: [
      { id: 'X-1', name: 'All India Bar Examination (AIBE)', conductedBy: 'Bar Council of India',
        about: 'Qualifying exam that newly enrolled advocates take to receive a Certificate of Practice.',
        eligibility: 'Law graduates enrolled with a State Bar Council. Check the current notification for details.',
        url: 'https://www.barcouncilofindia.org/' },
      { id: 'X-2', name: 'Civil Judge (Junior Division) / Judicial Magistrate', conductedBy: 'State Public Service Commissions or High Courts',
        about: 'Entry-level judicial services exam, usually in three stages: preliminary, mains and interview.',
        eligibility: 'Rules differ by state and have changed recently (for example, minimum years of practice). Always read the official notification.',
        url: '' },
      { id: 'X-3', name: 'Higher Judicial Service (District Judge)', conductedBy: 'High Courts',
        about: 'Direct recruitment of practising advocates as District Judges.',
        eligibility: 'Usually requires several years of practice as an advocate. See the conducting High Court\'s notification.',
        url: '' }
    ],

    // ---- Feedback (UML: Feedback → Add feedback) ----
    feedback: [
      { id: 'FB-1', userId: 'L-1002', name: 'Adv. Rohan Iyer', rating: 4, category: 'Suggestion',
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
