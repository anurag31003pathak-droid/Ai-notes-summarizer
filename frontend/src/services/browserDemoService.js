// Standalone Client-Side Demo Engine for static hosting (e.g. GitHub Pages)
// Mirrors the backend API contract using localStorage persistence.

const STORAGE_KEY = 'ains_static_demo_db_v1';
const CURRENT_USER_KEY = 'ains_static_current_user';

const STOP_WORDS = new Set([
  'the', 'is', 'in', 'at', 'of', 'on', 'and', 'a', 'an', 'to', 'for', 'with',
  'by', 'as', 'from', 'that', 'this', 'these', 'those', 'it', 'its', 'are',
  'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does',
  'did', 'will', 'would', 'could', 'should', 'can', 'may', 'might', 'must',
  'or', 'but', 'if', 'then', 'else', 'when', 'where', 'why', 'how', 'which',
  'who', 'whom', 'what', 'also', 'such', 'into', 'than', 'more', 'most',
  'other', 'some', 'many', 'much', 'very', 'only', 'over', 'under', 'between',
  'through', 'during', 'before', 'after', 'above', 'below', 'each', 'all',
  'both', 'few', 'no', 'not', 'nor', 'so', 'too', 'own', 'same', 'about',
  'using', 'used', 'use', 'one', 'two', 'three', 'example', 'however', 'therefore',
]);

const genId = () =>
  `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;

const createSeedDb = () => {
  const demoUserId = 'demo-user-001';
  const note1Id = 'demo-note-101';
  const note2Id = 'demo-note-102';
  const note3Id = 'demo-note-103';
  const now = Date.now();

  return {
    users: [
      {
        _id: demoUserId,
        name: 'Aarav Sharma',
        email: 'demo@ainotes.edu',
        password: 'Demo@1234',
        course: 'B.Tech Computer Science',
        themePreference: 'light',
        createdAt: new Date(now - 7 * 86400000).toISOString(),
      },
    ],
    notes: [
      {
        _id: note1Id,
        userId: demoUserId,
        title: 'Operating Systems: CPU Scheduling & Deadlocks',
        fileName: 'OS_Unit2_Scheduling_Deadlocks.pdf',
        fileType: 'pdf',
        fileSize: 42850,
        wordCount: 256,
        uploadDate: new Date(now - 3 * 86400000).toISOString(),
        originalText: `Chapter 1: CPU Scheduling Algorithms
CPU scheduling is the process of determining which ready process in memory is allocated the CPU next. The CPU scheduler selects from processes in the ready queue.
First-Come, First-Served (FCFS) scheduling allocates the CPU in the order processes arrive, which is simple but can suffer from the convoy effect where short processes wait behind long CPU-bound processes.
Shortest Job First (SJF) scheduling selects the waiting process with the smallest next CPU burst and achieves minimum average waiting time, though predicting burst length is challenging.
Round Robin (RR) scheduling assigns a fixed time quantum to each process in a circular queue, providing fair response time for interactive time-sharing systems.

Chapter 2: Deadlocks and Prevention
A deadlock is a situation where a set of processes are blocked because each process holds a resource and waits for another resource acquired by some other process.
Four Coffman conditions must hold simultaneously for deadlock: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.
Deadlock prevention ensures at least one of the four necessary conditions cannot hold, whereas deadlock avoidance uses algorithms like Banker's Algorithm to check for a safe state before allocating resources.`,
      },
      {
        _id: note2Id,
        userId: demoUserId,
        title: 'DBMS: Normalization & ACID Properties',
        fileName: 'DBMS_Normalization_ACID.docx',
        fileType: 'docx',
        fileSize: 31200,
        wordCount: 214,
        uploadDate: new Date(now - 2 * 86400000).toISOString(),
        originalText: `Chapter 1: Database Normalization
Normalization is the systematic process of organizing relational database tables to minimize data redundancy and eliminate insertion, update, and deletion anomalies.
First Normal Form (1NF) requires that every column contains atomic, indivisible values and each record is unique.
Second Normal Form (2NF) requires 1NF plus the removal of partial dependencies, meaning every non-key attribute must depend on the entire primary key.
Third Normal Form (3NF) removes transitive dependencies so non-key attributes depend only on the primary key.
Boyce-Codd Normal Form (BCNF) strengthens 3NF by requiring that for every functional dependency X -> Y, X must be a superkey.

Chapter 2: Transaction Management & ACID
A database transaction is a logical unit of work that must either complete entirely or have no effect at all.
ACID stands for Atomicity (all-or-nothing execution), Consistency (preserving database invariants), Isolation (concurrent transactions do not interfere), and Durability (committed changes survive system crashes).`,
      },
      {
        _id: note3Id,
        userId: demoUserId,
        title: 'Machine Learning: Supervised Learning Basics',
        fileName: 'ML_Supervised_Notes.txt',
        fileType: 'txt',
        fileSize: 1890,
        wordCount: 175,
        uploadDate: new Date(now - 86400000).toISOString(),
        originalText: `Supervised Learning Overview
Supervised learning trains models using labeled datasets where each input example is paired with a known target output.
Regression algorithms predict continuous numerical values, such as Linear Regression minimizing Mean Squared Error.
Classification algorithms assign inputs to discrete categories, such as Logistic Regression, Decision Trees, and Support Vector Machines.
Overfitting occurs when a model memorizes training noise and performs poorly on unseen test data, whereas underfitting occurs when the model is too simple to capture underlying patterns.
Cross-validation and regularization (L1 Lasso and L2 Ridge) help improve generalization on unseen data.`,
      },
    ],
    summaries: [
      {
        _id: 'demo-sum-201',
        userId: demoUserId,
        noteId: note1Id,
        summaryTitle: 'Operating Systems: CPU Scheduling & Deadlocks — Medium Summary',
        length: 'medium',
        mode: 'demo',
        isShared: true,
        shareToken: 'demo-os-summary-share',
        createdDate: new Date(now - 2.5 * 86400000).toISOString(),
        keyPoints: [
          'CPU scheduling decides which process in the ready queue receives CPU execution time next.',
          'FCFS is simple but prone to the convoy effect; SJF minimizes average waiting time; Round Robin guarantees fair response times via a time quantum.',
          'Deadlock occurs when processes wait cyclically for resources held by one another.',
          'All four Coffman conditions (Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait) must hold for deadlock.',
          "Banker's Algorithm prevents unsafe resource allocation states in deadlock avoidance.",
        ],
        keywords: ['CPU Scheduling', 'FCFS', 'SJF', 'Round Robin', 'Deadlock', 'Coffman Conditions', "Banker's Algorithm"],
        summaryContent: {
          mainHeading: 'Operating Systems: CPU Scheduling & Deadlocks',
          introduction:
            'This module covers how operating systems allocate CPU time across ready processes and how systems detect, prevent, or avoid deadlocks.',
          importantPoints: [
            'FCFS executes processes in arrival order but suffers from the convoy effect.',
            'Shortest Job First (SJF) yields minimum average waiting time.',
            'Round Robin uses a fixed time quantum for responsive multitasking.',
            'Deadlock requires Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
            "Banker's Algorithm checks for a safe sequence before granting resource requests.",
          ],
          keyConcepts: [
            { term: 'Convoy Effect', description: 'Short processes waiting behind one long CPU-bound process in FCFS.' },
            { term: 'Time Quantum', description: 'Fixed CPU slice given to each process in Round Robin scheduling.' },
            { term: 'Safe State', description: 'A state where the OS can allocate resources without deadlock.' },
          ],
          importantDefinitions: [
            { term: 'CPU Scheduling', definition: 'Selecting a process from the ready queue to execute on the CPU.' },
            { term: 'Deadlock', definition: 'A permanent blocking state where processes hold resources while waiting for resources held by others.' },
          ],
          conclusion:
            'Choosing the right scheduling algorithm balances throughput and responsiveness, while breaking any Coffman condition prevents deadlocks.',
          easyExplanation:
            'Think of CPU scheduling like a checkout line: FCFS is a single queue, SJF lets people with 1 item go first, and Round Robin gives everyone 30 seconds at a time. Deadlock is like a 4-way traffic gridlock.',
          chapterSummaries: [
            {
              chapterTitle: 'Chapter 1: CPU Scheduling Algorithms',
              summary: 'Compares FCFS, SJF, and Round Robin scheduling strategies and their trade-offs.',
              keyTakeaways: ['FCFS risks convoy effect', 'SJF minimizes average waiting time', 'Round Robin uses a time quantum'],
            },
            {
              chapterTitle: 'Chapter 2: Deadlocks and Prevention',
              summary: "Defines deadlock, lists the four Coffman conditions, and explains Banker's Algorithm.",
              keyTakeaways: ['Four conditions must hold simultaneously', 'Prevention breaks one condition', "Banker's Algorithm ensures a safe state"],
            },
          ],
        },
      },
      {
        _id: 'demo-sum-202',
        userId: demoUserId,
        noteId: note2Id,
        summaryTitle: 'DBMS: Normalization & ACID Properties — Short Summary',
        length: 'short',
        mode: 'demo',
        isShared: false,
        createdDate: new Date(now - 1.5 * 86400000).toISOString(),
        keyPoints: [
          'Normalization reduces redundancy and prevents insertion, update, and deletion anomalies.',
          '1NF enforces atomic values; 2NF removes partial dependencies; 3NF removes transitive dependencies.',
          'ACID guarantees reliable transactions: Atomicity, Consistency, Isolation, Durability.',
        ],
        keywords: ['Normalization', '1NF', '2NF', '3NF', 'BCNF', 'ACID', 'Transaction'],
        summaryContent: {
          mainHeading: 'DBMS: Normalization & ACID Properties',
          introduction:
            'A concise exam guide to structuring relational tables cleanly via normal forms and maintaining data integrity through ACID transactions.',
          importantPoints: [
            '1NF requires atomic column values.',
            '2NF eliminates partial dependencies on composite primary keys.',
            '3NF eliminates transitive dependencies between non-key attributes.',
            'ACID ensures transactions remain reliable under concurrency or crashes.',
          ],
          keyConcepts: [
            { term: 'BCNF', description: 'Every determinant X in X -> Y must be a superkey.' },
            { term: 'Atomicity', description: 'A transaction either executes completely or rolls back entirely.' },
          ],
          importantDefinitions: [
            { term: 'Normalization', definition: 'Organizing relational tables to reduce redundancy and anomalies.' },
            { term: 'Transaction', definition: 'A single logical unit of database work preserving consistency.' },
          ],
          conclusion:
            'Applying up to 3NF/BCNF keeps schemas clean, while ACID preserves correctness under concurrent operations.',
          easyExplanation:
            'Normalization avoids storing the same student address in 10 places; ACID ensures a bank transfer never deducts money without crediting the other account.',
          chapterSummaries: [],
        },
      },
    ],
    flashcards: [
      {
        _id: 'demo-fc-301',
        userId: demoUserId,
        noteId: note1Id,
        title: 'OS Scheduling & Deadlocks Flashcards',
        mode: 'demo',
        createdDate: new Date(now - 2 * 86400000).toISOString(),
        cards: [
          { question: 'What are the four Coffman conditions for deadlock?', answer: 'Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.', mastered: true },
          { question: 'What is the Convoy Effect in FCFS scheduling?', answer: 'When short processes wait behind one long CPU-bound process, reducing overall utilization.', mastered: false },
          { question: 'Which scheduling algorithm gives the minimum average waiting time?', answer: 'Shortest Job First (SJF) scheduling.', mastered: false },
          { question: "What is the purpose of Banker's Algorithm?", answer: 'Deadlock avoidance: it verifies whether resource allocation keeps the system in a safe state.', mastered: false },
        ],
      },
    ],
    quizzes: [
      {
        _id: 'demo-qz-401',
        userId: demoUserId,
        noteId: note2Id,
        title: 'DBMS Normalization & ACID Practice Quiz',
        mode: 'demo',
        createdDate: new Date(now - 86400000).toISOString(),
        questions: [
          {
            question: 'Which normal form specifically removes transitive dependencies?',
            options: ['1NF', '2NF', '3NF', 'Unnormalized Form'],
            correctAnswer: '3NF',
            explanation: 'Third Normal Form (3NF) removes transitive dependencies so non-key attributes depend only on the primary key.',
          },
          {
            question: 'What does the "I" in ACID stand for?',
            options: ['Integrity', 'Isolation', 'Indexing', 'Inheritance'],
            correctAnswer: 'Isolation',
            explanation: 'Isolation ensures concurrent transactions do not interfere with one another.',
          },
          {
            question: 'Which normal form requires every column to hold atomic, indivisible values?',
            options: ['1NF', '2NF', '3NF', 'BCNF'],
            correctAnswer: '1NF',
            explanation: 'First Normal Form (1NF) mandates atomic attribute values.',
          },
        ],
        shortAnswers: [
          {
            question: 'Explain the difference between 2NF and 3NF.',
            sampleAnswer: '2NF removes partial dependencies on a composite key, while 3NF removes transitive dependencies between non-key attributes.',
          },
          {
            question: 'Why is Atomicity critical in financial transactions?',
            sampleAnswer: 'Atomicity ensures all steps of a transaction succeed together or roll back completely, preventing partial updates.',
          },
        ],
      },
    ],
  };
};

const loadDb = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupt storage
  }
  const seed = createSeedDb();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
};

const saveDb = (db) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

const getCurrentUserId = () => {
  const token = localStorage.getItem('ains_token');
  if (token && token.startsWith('static-demo-')) {
    return token.replace('static-demo-', '');
  }
  return localStorage.getItem(CURRENT_USER_KEY) || 'demo-user-001';
};

// ---------------- LOCAL NLP HELPERS ----------------

const splitSentences = (text = '') =>
  text
    .replace(/\n+/g, '. ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => s.length > 25 && /[a-zA-Z]{3,}/.test(s));

const computeWordFrequencies = (text = '') => {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOP_WORDS.has(w));
  const freq = {};
  for (const w of words) freq[w] = (freq[w] || 0) + 1;
  return freq;
};

const scoreSentences = (sentences, freq) =>
  sentences.map((sentence, index) => {
    const words = sentence
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP_WORDS.has(w));
    let score = 0;
    for (const w of words) score += freq[w] || 0;
    const normalized = words.length > 0 ? score / Math.sqrt(words.length) : 0;
    const posBoost = index < 2 ? 1.25 : 1;
    const defBoost = /\b(is defined as|refers to|means|is a|is the process of|consists of)\b/i.test(sentence) ? 1.3 : 1;
    return { sentence, index, score: normalized * posBoost * defBoost };
  });

const extractKeywordsLocal = (text, count = 10) => {
  const freq = computeWordFrequencies(text);
  const caps = text.match(/\b[A-Z][a-zA-Z]{2,}(?:\s+[A-Z][a-zA-Z]{2,})?\b/g) || [];
  const combined = new Map();
  for (const [w, s] of Object.entries(freq)) {
    const formatted = w.charAt(0).toUpperCase() + w.slice(1);
    combined.set(formatted, (combined.get(formatted) || 0) + s);
  }
  for (const phrase of caps) {
    if (!STOP_WORDS.has(phrase.toLowerCase()) && phrase.length > 3) {
      combined.set(phrase, (combined.get(phrase) || 0) + 2);
    }
  }
  return Array.from(combined.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([t]) => t);
};

const detectChaptersLocal = (text = '') => {
  const lines = text.split('\n');
  const numbered = /^(?:chapter\s+\d+|unit\s+\d+|module\s+\d+|section\s+\d+|\d+\.\s+[A-Z]|#{1,3}\s+)/i;
  const allCaps = /^[A-Z][A-Z0-9\s:&,-]{4,60}$/;
  const chapters = [];
  let title = 'Introduction & Overview';
  let buf = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      buf.push('');
      continue;
    }
    if (line.length <= 85 && !line.endsWith('.') && (numbered.test(line) || allCaps.test(line))) {
      const body = buf.join('\n').trim();
      if (body.length > 40) chapters.push({ title: title.replace(/^#{1,3}\s*/, ''), content: body });
      title = line.replace(/^#{1,3}\s*/, '');
      buf = [];
    } else {
      buf.push(line);
    }
  }
  const rem = buf.join('\n').trim();
  if (rem.length > 40) chapters.push({ title: title.replace(/^#{1,3}\s*/, ''), content: rem });
  return chapters.length ? chapters : [{ title: 'Complete Notes', content: text.trim() }];
};

const extractDefinitionsLocal = (sentences, keywords) => {
  const defs = [];
  for (const s of sentences) {
    const colon = s.match(/^([A-Za-z0-9\s()-]{3,40}):\s+(.{15,})$/);
    if (colon) {
      defs.push({ term: colon[1].trim(), definition: colon[2].trim() });
      continue;
    }
    const m = s.match(/^([A-Z][^:.]{2,45}?)\s+(?:is defined as|refers to|means|is a|is an|is the)\s+(.+)$/i);
    if (m) defs.push({ term: m[1].trim(), definition: s });
    if (defs.length >= 4) break;
  }
  if (defs.length < 3) {
    for (const kw of keywords) {
      if (defs.some((d) => d.term.toLowerCase() === kw.toLowerCase())) continue;
      const match = sentences.find((s) => s.toLowerCase().includes(kw.toLowerCase()));
      if (match) defs.push({ term: kw, definition: match });
      if (defs.length >= 4) break;
    }
  }
  return defs;
};

const countWords = (text = '') => (text.trim() ? text.trim().split(/\s+/).length : 0);

// ---------------- STATIC API IMPLEMENTATION ----------------

export const browserDemoApi = {
  health: async () => ({
    status: 'ok',
    service: 'AI Notes Summarizer (Static Browser Demo Mode)',
    dbMode: 'demo',
    aiMode: 'demo',
    isDemoMode: true,
    isStaticPagesMode: true,
  }),

  register: async ({ name, email, password, course }) => {
    const db = loadDb();
    if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const user = {
      _id: genId(),
      name,
      email: email.toLowerCase(),
      password,
      course: course || 'Computer Science & Engineering',
      themePreference: 'light',
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    saveDb(db);
    localStorage.setItem(CURRENT_USER_KEY, user._id);
    const { password: _, ...safe } = user;
    return { token: `static-demo-${user._id}`, user: safe };
  },

  login: async ({ email, password }) => {
    const db = loadDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.password !== password) {
      throw new Error('Invalid email or password.');
    }
    localStorage.setItem(CURRENT_USER_KEY, user._id);
    const { password: _, ...safe } = user;
    return { token: `static-demo-${user._id}`, user: safe };
  },

  demoLogin: async () => {
    const db = loadDb();
    const user = db.users[0];
    localStorage.setItem(CURRENT_USER_KEY, user._id);
    const { password: _, ...safe } = user;
    return { token: `static-demo-${user._id}`, user: safe, isDemoAccount: true };
  },

  getProfile: async () => {
    const db = loadDb();
    const uid = getCurrentUserId();
    const user = db.users.find((u) => u._id === uid);
    if (!user) {
      const err = new Error('Session expired');
      err.status = 401;
      throw err;
    }
    const notes = db.notes.filter((n) => n.userId === uid);
    const summaries = db.summaries.filter((s) => s.userId === uid);
    const flashcards = db.flashcards.filter((f) => f.userId === uid);
    const quizzes = db.quizzes.filter((q) => q.userId === uid);
    const { password: _, ...safe } = user;
    return {
      user: safe,
      stats: {
        totalNotes: notes.length,
        totalSummaries: summaries.length,
        totalFlashcardSets: flashcards.length,
        totalQuizzes: quizzes.length,
        totalWordsProcessed: notes.reduce((s, n) => s + (n.wordCount || 0), 0),
        recentSummaries: summaries.slice(0, 4),
        recentNotes: notes.slice(0, 4),
        recentActivity: [
          ...notes.map((n) => ({ id: n._id, type: 'note', title: n.title, subtitle: `${n.fileType.toUpperCase()} • ${n.wordCount} words`, date: n.uploadDate })),
          ...summaries.map((s) => ({ id: s._id, type: 'summary', title: s.summaryTitle, subtitle: `${s.length} summary • Browser Demo`, date: s.createdDate })),
        ]
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .slice(0, 6),
      },
    };
  },

  updateProfile: async (updates) => {
    const db = loadDb();
    const uid = getCurrentUserId();
    const idx = db.users.findIndex((u) => u._id === uid);
    if (idx === -1) throw new Error('User not found.');
    db.users[idx] = { ...db.users[idx], ...updates };
    saveDb(db);
    const { password: _, ...safe } = db.users[idx];
    return { user: safe };
  },

  uploadNoteFile: async (formData) => {
    const file = formData.get('file');
    const titleInput = (formData.get('title') || '').toString().trim();
    if (!file) throw new Error('No file selected.');
    const name = file.name || 'notes.txt';
    const ext = name.toLowerCase().slice(name.lastIndexOf('.'));
    let text = '';
    let fileType = 'txt';

    if (ext === '.txt') {
      fileType = 'txt';
      text = (await file.text()).trim();
    } else if (ext === '.docx') {
      fileType = 'docx';
      const mammothMod = await import('mammoth/mammoth.browser.min.js');
      const mammoth = mammothMod.default || mammothMod;
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      text = (result?.value || '').trim();
    } else if (ext === '.pdf') {
      fileType = 'pdf';
      const pdfjsLib = await import('pdfjs-dist/build/pdf.mjs');
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url
      ).toString();
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
      const pages = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        pages.push(content.items.map((it) => it.str).join(' '));
      }
      text = pages.join('\n\n').trim();
    } else {
      throw new Error('Unsupported file format. Please upload PDF, DOCX, or TXT.');
    }

    if (text.length < 30) {
      throw new Error(
        'Could not extract at least 30 characters of readable text. If this is a scanned image PDF, please paste the text directly.'
      );
    }

    const db = loadDb();
    const uid = getCurrentUserId();
    const note = {
      _id: genId(),
      userId: uid,
      title: titleInput || name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
      originalText: text,
      fileName: name,
      fileType,
      fileSize: file.size || text.length,
      wordCount: countWords(text),
      uploadDate: new Date().toISOString(),
    };
    db.notes.unshift(note);
    saveDb(db);
    return { note };
  },

  createTextNote: async ({ title, text }) => {
    const cleaned = (text || '').trim();
    if (cleaned.length < 30) throw new Error('Please paste at least 30 characters of notes.');
    const db = loadDb();
    const uid = getCurrentUserId();
    const note = {
      _id: genId(),
      userId: uid,
      title: (title || '').trim() || 'Pasted Study Notes',
      originalText: cleaned,
      fileName: 'Pasted Text',
      fileType: 'text',
      fileSize: cleaned.length,
      wordCount: countWords(cleaned),
      uploadDate: new Date().toISOString(),
    };
    db.notes.unshift(note);
    saveDb(db);
    return { note };
  },

  getNotes: async ({ search = '', fileType = 'all', sort = 'newest' } = {}) => {
    const db = loadDb();
    const uid = getCurrentUserId();
    let notes = db.notes.filter((n) => n.userId === uid);
    if (fileType && fileType !== 'all') notes = notes.filter((n) => n.fileType === fileType);
    if (search) {
      const q = search.toLowerCase();
      notes = notes.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.fileName.toLowerCase().includes(q) ||
          n.originalText.toLowerCase().includes(q)
      );
    }
    notes.sort((a, b) => {
      if (sort === 'oldest') return new Date(a.uploadDate) - new Date(b.uploadDate);
      if (sort === 'title') return a.title.localeCompare(b.title);
      return new Date(b.uploadDate) - new Date(a.uploadDate);
    });
    const summaries = db.summaries.filter((s) => s.userId === uid);
    const enriched = notes.map((n) => {
      const linked = summaries.filter((s) => s.noteId === n._id);
      return { ...n, summaryCount: linked.length, latestSummaryId: linked[0]?._id || null };
    });
    return { notes: enriched };
  },

  getNote: async (id) => {
    const db = loadDb();
    const note = db.notes.find((n) => n._id === id && n.userId === getCurrentUserId());
    if (!note) throw new Error('Note not found.');
    return { note };
  },

  updateNote: async (id, updates) => {
    const db = loadDb();
    const idx = db.notes.findIndex((n) => n._id === id && n.userId === getCurrentUserId());
    if (idx === -1) throw new Error('Note not found.');
    db.notes[idx] = { ...db.notes[idx], ...updates };
    saveDb(db);
    return { note: db.notes[idx] };
  },

  deleteNote: async (id) => {
    const db = loadDb();
    const uid = getCurrentUserId();
    db.notes = db.notes.filter((n) => !(n._id === id && n.userId === uid));
    db.summaries = db.summaries.filter((s) => !(s.noteId === id && s.userId === uid));
    db.flashcards = db.flashcards.filter((f) => !(f.noteId === id && f.userId === uid));
    db.quizzes = db.quizzes.filter((q) => !(q.noteId === id && q.userId === uid));
    saveDb(db);
    return { message: 'Note deleted.' };
  },

  summarize: async ({ noteId, title, length = 'medium', includeChapters = true }) => {
    const db = loadDb();
    const uid = getCurrentUserId();
    const note = db.notes.find((n) => n._id === noteId && n.userId === uid);
    if (!note) throw new Error('Note not found.');

    const usedTitle = (title || note.title).trim();
    const sentences = splitSentences(note.originalText);
    const freq = computeWordFrequencies(note.originalText);
    const scored = scoreSentences(sentences, freq);
    const pointCount = length === 'short' ? 4 : length === 'detailed' ? 9 : 6;
    const top = [...scored]
      .sort((a, b) => b.score - a.score)
      .slice(0, pointCount)
      .sort((a, b) => a.index - b.index);
    const keywords = extractKeywordsLocal(note.originalText, length === 'detailed' ? 12 : 8);
    const importantPoints = top.map((t) => t.sentence);
    const definitions = extractDefinitionsLocal(sentences, keywords);

    const chapterSummaries = includeChapters
      ? detectChaptersLocal(note.originalText).slice(0, 6).map((ch) => {
          const chSents = splitSentences(ch.content);
          const chTop = scoreSentences(chSents, freq).sort((a, b) => b.score - a.score).slice(0, 3);
          return {
            chapterTitle: ch.title,
            summary: chTop.map((s) => s.sentence).join(' ') || ch.content.slice(0, 220),
            keyTakeaways: chTop.map((s) => s.sentence),
          };
        })
      : [];

    const summary = {
      _id: genId(),
      userId: uid,
      noteId: note._id,
      summaryTitle: `${usedTitle} — ${length.charAt(0).toUpperCase() + length.slice(1)} Summary`,
      length,
      mode: 'demo',
      isShared: false,
      createdDate: new Date().toISOString(),
      keyPoints: importantPoints,
      keywords,
      summaryContent: {
        mainHeading: usedTitle,
        introduction: sentences.slice(0, 2).join(' ') || `Overview of ${usedTitle}.`,
        importantPoints,
        keyConcepts: keywords.slice(0, 4).map((kw) => ({
          term: kw,
          description: sentences.find((s) => s.toLowerCase().includes(kw.toLowerCase())) || `Key topic in ${usedTitle}.`,
        })),
        importantDefinitions: definitions,
        conclusion: sentences[sentences.length - 1] || `Reviewing ${keywords.slice(0, 3).join(', ')} reinforces core mastery.`,
        easyExplanation: `In simple terms, "${usedTitle}" covers ${keywords.slice(0, 4).join(', ')}. ${importantPoints[0] || ''}`,
        chapterSummaries,
      },
    };
    db.summaries.unshift(summary);
    saveDb(db);
    return {
      summary,
      note,
      isDemoMode: true,
      engineNotice: 'Generated using Browser Demo Engine (GitHub Pages Static Mode).',
    };
  },

  extractKeyPoints: async ({ noteId }) => {
    const db = loadDb();
    const note = db.notes.find((n) => n._id === noteId);
    if (!note) throw new Error('Note not found.');
    const sents = splitSentences(note.originalText);
    const freq = computeWordFrequencies(note.originalText);
    const keyPoints = scoreSentences(sents, freq).sort((a, b) => b.score - a.score).slice(0, 7).map((s) => s.sentence);
    return { keyPoints, isDemoMode: true };
  },

  extractKeywords: async ({ noteId }) => {
    const db = loadDb();
    const note = db.notes.find((n) => n._id === noteId);
    if (!note) throw new Error('Note not found.');
    return { keywords: extractKeywordsLocal(note.originalText, 12), isDemoMode: true };
  },

  simplifyNotes: async ({ noteId }) => {
    const db = loadDb();
    const note = db.notes.find((n) => n._id === noteId);
    if (!note) throw new Error('Note not found.');
    const sents = splitSentences(note.originalText).slice(0, 5);
    const kws = extractKeywordsLocal(note.originalText, 5);
    return {
      simplifiedText: `Plain-Language Breakdown:\n\nCore Concepts: ${kws.join(', ')}\n\n${sents.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
      isDemoMode: true,
    };
  },

  generateFlashcards: async ({ noteId, count = 8 }) => {
    const db = loadDb();
    const uid = getCurrentUserId();
    const note = db.notes.find((n) => n._id === noteId && n.userId === uid);
    if (!note) throw new Error('Note not found.');
    const sents = splitSentences(note.originalText);
    const kws = extractKeywordsLocal(note.originalText, count + 2);
    const cards = kws.slice(0, count).map((kw) => ({
      question: `Explain the role or definition of "${kw}" in ${note.title}.`,
      answer: sents.find((s) => s.toLowerCase().includes(kw.toLowerCase())) || `Core concept covered in ${note.title}.`,
      mastered: false,
    }));
    const flashcardSet = {
      _id: genId(),
      userId: uid,
      noteId: note._id,
      title: `${note.title} Flashcards`,
      mode: 'demo',
      createdDate: new Date().toISOString(),
      cards,
    };
    db.flashcards.unshift(flashcardSet);
    saveDb(db);
    return { flashcardSet, isDemoMode: true, engineNotice: 'Flashcards generated in Browser Demo Mode.' };
  },

  listFlashcards: async () => {
    const db = loadDb();
    return { flashcards: db.flashcards.filter((f) => f.userId === getCurrentUserId()) };
  },

  updateFlashcardDeck: async (id, { cards }) => {
    const db = loadDb();
    const idx = db.flashcards.findIndex((f) => f._id === id && f.userId === getCurrentUserId());
    if (idx === -1) throw new Error('Deck not found.');
    db.flashcards[idx] = { ...db.flashcards[idx], cards };
    saveDb(db);
    return { flashcardSet: db.flashcards[idx] };
  },

  deleteFlashcardDeck: async (id) => {
    const db = loadDb();
    db.flashcards = db.flashcards.filter((f) => !(f._id === id && f.userId === getCurrentUserId()));
    saveDb(db);
    return { message: 'Deleted.' };
  },

  generateQuiz: async ({ noteId, count = 5 }) => {
    const db = loadDb();
    const uid = getCurrentUserId();
    const note = db.notes.find((n) => n._id === noteId && n.userId === uid);
    if (!note) throw new Error('Note not found.');
    const sents = splitSentences(note.originalText);
    const kws = extractKeywordsLocal(note.originalText, 12);
    const questions = [];
    for (let i = 0; i < kws.length && questions.length < count; i++) {
      const target = kws[i];
      const match = sents.find((s) => s.toLowerCase().includes(target.toLowerCase()));
      if (!match) continue;
      const masked = match.replace(new RegExp(`\\b${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'), '________');
      if (masked === match) continue;
      const distractors = kws.filter((k) => k.toLowerCase() !== target.toLowerCase()).slice(0, 3);
      while (distractors.length < 3) distractors.push(`Option ${distractors.length + 1}`);
      questions.push({
        question: `Fill in the blank: "${masked}"`,
        options: [target, ...distractors].sort(),
        correctAnswer: target,
        explanation: match,
      });
    }
    if (questions.length === 0) {
      const ans = kws[0] || 'Core Concept';
      questions.push({
        question: `Which key concept is discussed in "${note.title}"?`,
        options: [ans, 'Concept B', 'Concept C', 'Concept D'],
        correctAnswer: ans,
        explanation: sents[0] || note.title,
      });
    }
    const quiz = {
      _id: genId(),
      userId: uid,
      noteId: note._id,
      title: `${note.title} Practice Quiz`,
      mode: 'demo',
      createdDate: new Date().toISOString(),
      questions,
      shortAnswers: sents.slice(0, 3).map((s, idx) => ({
        question: `Briefly explain ${kws[idx] || `concept #${idx + 1}`} from ${note.title}.`,
        sampleAnswer: s,
      })),
    };
    db.quizzes.unshift(quiz);
    saveDb(db);
    return { quiz, isDemoMode: true, engineNotice: 'Quiz generated in Browser Demo Mode.' };
  },

  listQuizzes: async () => {
    const db = loadDb();
    return { quizzes: db.quizzes.filter((q) => q.userId === getCurrentUserId()) };
  },

  deleteQuiz: async (id) => {
    const db = loadDb();
    db.quizzes = db.quizzes.filter((q) => !(q._id === id && q.userId === getCurrentUserId()));
    saveDb(db);
    return { message: 'Deleted.' };
  },

  askAssistant: async ({ noteId, question }) => {
    const db = loadDb();
    const note = db.notes.find((n) => n._id === noteId);
    if (!note) throw new Error('Note not found.');
    const sents = splitSentences(note.originalText);
    const qWords = question
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
    const matches = sents
      .map((s) => ({ s, hits: qWords.reduce((a, w) => a + (s.toLowerCase().includes(w) ? 1 : 0), 0) }))
      .filter((x) => x.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 3);
    return {
      answer: matches.length
        ? `Based on "${note.title}":\n\n${matches.map((m) => `• ${m.s}`).join('\n')}`
        : `From "${note.title}": ${sents.slice(0, 2).join(' ')}`,
      isDemoMode: true,
    };
  },

  getSummaries: async () => {
    const db = loadDb();
    return { summaries: db.summaries.filter((s) => s.userId === getCurrentUserId()) };
  },

  getSummary: async (id) => {
    const db = loadDb();
    const summary = db.summaries.find((s) => s._id === id && s.userId === getCurrentUserId());
    if (!summary) throw new Error('Summary not found.');
    const note = db.notes.find((n) => n._id === summary.noteId) || null;
    return { summary, note };
  },

  updateSummary: async (id, updates) => {
    const db = loadDb();
    const idx = db.summaries.findIndex((s) => s._id === id && s.userId === getCurrentUserId());
    if (idx === -1) throw new Error('Summary not found.');
    const next = { ...db.summaries[idx], ...updates };
    if (updates.isShared && !next.shareToken) {
      next.shareToken = genId();
    }
    db.summaries[idx] = next;
    saveDb(db);
    return { summary: next };
  },

  deleteSummary: async (id) => {
    const db = loadDb();
    db.summaries = db.summaries.filter((s) => !(s._id === id && s.userId === getCurrentUserId()));
    saveDb(db);
    return { message: 'Summary deleted.' };
  },

  getSharedSummary: async (token) => {
    const db = loadDb();
    const summary = db.summaries.find((s) => s.shareToken === token && s.isShared);
    if (!summary) throw new Error('Shared summary link is invalid or disabled.');
    return { summary };
  },
};
