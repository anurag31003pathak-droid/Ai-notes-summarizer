import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'demo-db.json');

const generateId = () => crypto.randomBytes(12).toString('hex');

const createSeedData = () => {
  const demoUserId = '65f000000000000000000001';
  const note1Id = '65f000000000000000000101';
  const note2Id = '65f000000000000000000102';
  const note3Id = '65f000000000000000000103';

  const now = Date.now();
  const demoPasswordHash = bcrypt.hashSync('Demo@1234', 10);

  return {
    users: [
      {
        _id: demoUserId,
        name: 'Aarav Sharma',
        email: 'demo@ainotes.edu',
        password: demoPasswordHash,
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
        _id: '65f000000000000000000201',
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
            { term: 'Convoy Effect', description: 'Short CPU-bound or I/O-bound processes waiting behind one long CPU-bound process in FCFS.' },
            { term: 'Time Quantum', description: 'Fixed CPU slice given to each process in Round Robin scheduling.' },
            { term: 'Safe State', description: 'A state where the OS can allocate resources to all processes in some order without deadlock.' },
          ],
          importantDefinitions: [
            { term: 'CPU Scheduling', definition: 'Selecting a process from the ready queue to execute on the CPU.' },
            { term: 'Deadlock', definition: 'A permanent blocking state where processes hold resources while waiting for resources held by others.' },
          ],
          conclusion:
            'Choosing the right scheduling algorithm balances throughput and responsiveness, while breaking any Coffman condition prevents deadlocks.',
          easyExplanation:
            'Think of CPU scheduling like a checkout line: FCFS is a single queue, SJF lets people with 1 item go first, and Round Robin gives everyone 30 seconds at a time. Deadlock is like a 4-way traffic gridlock where nobody can move until someone backs up.',
          chapterSummaries: [
            {
              chapterTitle: 'Chapter 1: CPU Scheduling Algorithms',
              summary: 'Compares FCFS, SJF, and Round Robin scheduling strategies and their trade-offs in waiting time and fairness.',
              keyTakeaways: ['FCFS is simple but risks convoy effect', 'SJF minimizes average waiting time', 'Round Robin uses a time quantum'],
            },
            {
              chapterTitle: 'Chapter 2: Deadlocks and Prevention',
              summary: "Defines deadlock, lists the four necessary Coffman conditions, and contrasts prevention with Banker's Algorithm avoidance.",
              keyTakeaways: ['Four conditions must hold simultaneously', 'Prevention breaks one condition', "Banker's Algorithm ensures a safe state"],
            },
          ],
        },
      },
      {
        _id: '65f000000000000000000202',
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
            'ACID ensures transactions are reliable even under concurrency or crashes.',
          ],
          keyConcepts: [
            { term: 'BCNF', description: 'Every determinant X in a functional dependency X -> Y must be a superkey.' },
            { term: 'Atomicity', description: 'A transaction either executes completely or rolls back entirely.' },
          ],
          importantDefinitions: [
            { term: 'Normalization', definition: 'Organizing relational tables to reduce redundancy and anomalies.' },
            { term: 'Transaction', definition: 'A single logical unit of database work preserving consistency.' },
          ],
          conclusion:
            'Applying up to 3NF/BCNF keeps schemas clean, while ACID preserves correctness under concurrent operations.',
          easyExplanation:
            'Normalization avoids storing the same student address in 10 places; ACID ensures a bank transfer never deducts money from one account without crediting the other.',
          chapterSummaries: [],
        },
      },
    ],
    flashcards: [
      {
        _id: '65f000000000000000000301',
        userId: demoUserId,
        noteId: note1Id,
        title: 'OS Scheduling & Deadlocks Flashcards',
        mode: 'demo',
        createdDate: new Date(now - 2 * 86400000).toISOString(),
        questions: [
          'What are the four Coffman conditions for deadlock?',
          'What is the Convoy Effect in FCFS scheduling?',
          'Which scheduling algorithm gives the minimum average waiting time?',
          "What is the purpose of Banker's Algorithm?",
        ],
        answers: [
          'Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
          'When short processes wait behind one long CPU-bound process, reducing CPU/device utilization.',
          'Shortest Job First (SJF) scheduling.',
          'Deadlock avoidance: it checks whether granting a resource request keeps the system in a safe state.',
        ],
        cards: [
          {
            question: 'What are the four Coffman conditions for deadlock?',
            answer: 'Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
            mastered: true,
          },
          {
            question: 'What is the Convoy Effect in FCFS scheduling?',
            answer: 'When short processes wait behind one long CPU-bound process, reducing overall utilization.',
            mastered: false,
          },
          {
            question: 'Which scheduling algorithm gives the minimum average waiting time?',
            answer: 'Shortest Job First (SJF) scheduling.',
            mastered: false,
          },
          {
            question: "What is the purpose of Banker's Algorithm?",
            answer: 'Deadlock avoidance: it verifies whether resource allocation keeps the system in a safe state.',
            mastered: false,
          },
        ],
      },
    ],
    quizzes: [
      {
        _id: '65f000000000000000000401',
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

class DemoStore {
  constructor() {
    this.data = null;
  }

  ensureLoaded() {
    if (this.data) return;
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
      } else {
        this.data = createSeedData();
        this.persist();
      }
    } catch (error) {
      console.warn('[DemoStore] Failed to load JSON store, resetting seed data:', error.message);
      this.data = createSeedData();
    }
  }

  persist() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (error) {
      console.warn('[DemoStore] Persist error:', error.message);
    }
  }

  newId() {
    return generateId();
  }
}

export const demoStore = new DemoStore();
