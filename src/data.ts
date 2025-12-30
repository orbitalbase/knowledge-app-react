import { create } from "@bufbuild/protobuf";
import type { Article } from "@knowledge-system/shared/knowledge";
import type { LearningPath } from "@knowledge-system/shared/learning-path";
import type { Quiz } from "@knowledge-system/shared/quiz";
import {
  ArticleSchema,
  AuthorSchema,
  Category,
  Difficulty,
} from "@knowledge-system/shared/knowledge";
import {
  LearningPathSchema,
  SyllabusNodeSchema,
  PathUpdateSchema,
  NodeStatus,
  NodeType,
} from "@knowledge-system/shared/learning-path";
import {
  QuizSchema,
  QuizQuestionSchema,
} from "@knowledge-system/shared/quiz";

export const articles: Article[] = [
  create(ArticleSchema, {
    id: "1",
    title: "The Psychology of Minimalism in Digital Product Design",
    excerpt:
      "Why less isn't always more, but better. Understanding cognitive load and decision paralysis in modern interfaces.",
    content: `
      <p>Minimalism is often misunderstood as simply removing elements until nothing else can be taken away. However, in the context of digital product design, minimalism is a tool for focus.</p>
      <h3>The Cognitive Cost of Clutter</h3>
      <p>Every element on a screen competes for the user's attention. When we reduce the number of elements, we increase the potency of what remains. This is not just about aesthetics; it is about function. By reducing visual noise, we allow the user to process information more efficiently.</p>
      <p>Consider the "white space" – it is not empty space, it is an active design element. It provides breathing room for the eyes and creates structure without the need for visible borders.</p>
      <h3>Bold Typography as a Guide</h3>
      <p>When images are stripped away, typography must step up to do the heavy lifting. Hierarchy becomes paramount. A bold header does not just announce a section; it creates a visual anchor.</p>
    `,
    author: create(AuthorSchema, {
      name: "Elena Fisher",
      avatar: "https://picsum.photos/100/100?random=1",
      role: "Product Designer",
    }),
    date: "Oct 24, 2023",
    readTime: "6 min read",
    tags: ["Design", "UX", "Minimalism", "Psychology"],
    imageUrl: "https://picsum.photos/800/600?random=1",
    difficulty: Difficulty.INTERMEDIATE,
    category: Category.DEEP_DIVE,
    prerequisites: ["101", "102"],
    relatedIds: ["7"],
  }),
  create(ArticleSchema, {
    id: "101",
    title: "Visual Hierarchy Fundamentals",
    excerpt:
      "The absolute basics of how humans scan and process visual information. Start here.",
    content:
      "<p>Before we can break the rules, we must understand them. Visual hierarchy is the order in which the human eye perceives what it sees...</p>",
    author: create(AuthorSchema, {
      name: "Elena Fisher",
      avatar: "https://picsum.photos/100/100?random=1",
      role: "Product Designer",
    }),
    date: "Sep 10, 2023",
    readTime: "4 min read",
    tags: ["Design", "Fundamentals"],
    difficulty: Difficulty.BEGINNER,
    category: Category.FUNDAMENTAL,
  }),
  create(ArticleSchema, {
    id: "102",
    title: "Understanding Cognitive Load",
    excerpt:
      "How much mental effort is required to use your interface? Measuring and reducing load.",
    content:
      "<p>Cognitive load refers to the amount of working memory resources used...</p>",
    author: create(AuthorSchema, {
      name: "Elena Fisher",
      avatar: "https://picsum.photos/100/100?random=1",
      role: "Product Designer",
    }),
    date: "Sep 15, 2023",
    readTime: "5 min read",
    tags: ["Design", "Psychology"],
    difficulty: Difficulty.BEGINNER,
    category: Category.FUNDAMENTAL,
    prerequisites: ["101"],
  }),
  create(ArticleSchema, {
    id: "2",
    title: "Mastering React Hooks: Beyond the Basics",
    excerpt:
      "A deep dive into useMemo, useCallback, and custom hooks. Stop re-rendering your entire application unnecessarily.",
    content: `
      <p>React Hooks changed the way we write components, shifting the paradigm from class-based lifecycles to functional synchronization. But are you using them correctly?</p>
      <h3>The Dependency Array Trap</h3>
      <p>One of the most common mistakes is lying to the dependency array. We've all done it. The linter warns us, and we disable the warning. This leads to stale closures and unpredictable bugs.</p>
      <p><code>useCallback</code> and <code>useMemo</code> are powerful tools for performance optimization, but they come with a cost. Memoization itself is not free. It consumes memory to store the previous result. Therefore, blindly wrapping everything in <code>useMemo</code> is actually an anti-pattern.</p>
    `,
    author: create(AuthorSchema, {
      name: "Marcus Chen",
      avatar: "https://picsum.photos/100/100?random=2",
      role: "Senior Engineer",
    }),
    date: "Nov 02, 2023",
    readTime: "12 min read",
    tags: ["React", "Engineering", "JavaScript", "Performance"],
    difficulty: Difficulty.ADVANCED,
    category: Category.DEEP_DIVE,
    prerequisites: ["5"],
  }),
  create(ArticleSchema, {
    id: "3",
    title: "Systemic Thinking for Solopreneurs",
    excerpt:
      "How to build systems that scale yourself out of the daily operations. The art of automation and delegation.",
    content: `
      <p>As a solopreneur, you are the bottleneck. Every decision, every email, every line of code goes through you. This is sustainable for a month, maybe a year, but it is not a scalable business model.</p>
      <p>Systemic thinking involves viewing your business not as a series of tasks, but as a machine. Your job is to design the machine, not to be a cog within it.</p>
    `,
    author: create(AuthorSchema, {
      name: "Sarah Jenkins",
      avatar: "https://picsum.photos/100/100?random=3",
      role: "Founder",
    }),
    date: "Nov 15, 2023",
    readTime: "4 min read",
    tags: ["Business", "Productivity", "Systems"],
    imageUrl: "https://picsum.photos/800/600?random=3",
    difficulty: Difficulty.BEGINNER,
    category: Category.OPINION,
  }),
  create(ArticleSchema, {
    id: "4",
    title: "The Future of Typography on the Web",
    excerpt:
      "Variable fonts, fluid typography, and the return of the serif. Why the web is getting more editorial.",
    content: `
      <p>For a long time, the web was dominated by safe sans-serif fonts. Arial, Helvetica, Verdana. They were safe, legible on low-resolution screens, and boring.</p>
      <p>With high-density displays becoming the norm, we are seeing a renaissance of editorial design on the web. Serif fonts are back, and they are bolder than ever.</p>
    `,
    author: create(AuthorSchema, {
      name: "Davide Russo",
      avatar: "https://picsum.photos/100/100?random=4",
      role: "Typographer",
    }),
    date: "Nov 20, 2023",
    readTime: "5 min read",
    tags: ["Design", "Typography", "Web"],
    difficulty: Difficulty.INTERMEDIATE,
    category: Category.NEWS,
    prerequisites: ["101"],
  }),
  create(ArticleSchema, {
    id: "5",
    title: "Understanding Asynchronous JavaScript",
    excerpt:
      "From callbacks to Promises to Async/Await. Visualizing the event loop.",
    content: `
      <p>JavaScript is single-threaded. This means it can only do one thing at a time. Yet, it powers the most dynamic applications in the world. How? The Event Loop.</p>
    `,
    author: create(AuthorSchema, {
      name: "Marcus Chen",
      avatar: "https://picsum.photos/100/100?random=2",
      role: "Senior Engineer",
    }),
    date: "Dec 01, 2023",
    readTime: "8 min read",
    tags: ["Engineering", "JavaScript"],
    imageUrl: "https://picsum.photos/800/600?random=5",
    difficulty: Difficulty.INTERMEDIATE,
    category: Category.FUNDAMENTAL,
  }),
  create(ArticleSchema, {
    id: "6",
    title: "Why I Stopped Using TDD",
    excerpt:
      "Test Driven Development is a religion, not a silver bullet. Here is why practical testing beats theoretical purity.",
    content: "<p>Controversial opinion...</p>",
    author: create(AuthorSchema, {
      name: "Alex Rivera",
      avatar: "https://picsum.photos/100/100?random=6",
      role: "CTO",
    }),
    date: "Dec 05, 2023",
    readTime: "5 min read",
    tags: ["Engineering", "Testing", "Opinion"],
    difficulty: Difficulty.INTERMEDIATE,
    category: Category.OPINION,
  }),
  create(ArticleSchema, {
    id: "7",
    title: "CSS Grid vs Flexbox: The Final Verdict",
    excerpt:
      "Stop guessing. Here is the definitive guide on when to use which layout engine in 2024.",
    content: "<p>Layouts have evolved...</p>",
    author: create(AuthorSchema, {
      name: "Elena Fisher",
      avatar: "https://picsum.photos/100/100?random=1",
      role: "Product Designer",
    }),
    date: "Dec 10, 2023",
    readTime: "10 min read",
    tags: ["Design", "CSS", "Engineering"],
    difficulty: Difficulty.BEGINNER,
    category: Category.DEEP_DIVE,
    prerequisites: ["101"],
  }),
  create(ArticleSchema, {
    id: "8",
    title: "Accessibility is Not an Edge Case",
    excerpt:
      "Designing for the 20% is designing for everyone. Simple wins for a more inclusive web.",
    content: "<p>A11y matters...</p>",
    author: create(AuthorSchema, {
      name: "Sarah Jenkins",
      avatar: "https://picsum.photos/100/100?random=3",
      role: "Founder",
    }),
    date: "Dec 12, 2023",
    readTime: "3 min read",
    tags: ["Design", "Accessibility"],
    difficulty: Difficulty.BEGINNER,
    category: Category.QUICK_TIP,
  }),
  create(ArticleSchema, {
    id: "9",
    title: "The Rise of AI in Creative Workflows",
    excerpt:
      "How generative models are changing the role of the designer from creator to curator.",
    content: "<p>AI is here...</p>",
    author: create(AuthorSchema, {
      name: "Davide Russo",
      avatar: "https://picsum.photos/100/100?random=4",
      role: "Typographer",
    }),
    date: "Dec 15, 2023",
    readTime: "7 min read",
    tags: ["AI", "Design", "Future"],
    imageUrl: "https://picsum.photos/800/600?random=9",
    difficulty: Difficulty.INTERMEDIATE,
    category: Category.NEWS,
  }),
  create(ArticleSchema, {
    id: "zk-1",
    title: "Zero Knowledge Proofs: The ELI5",
    excerpt:
      "Proving you know a secret without revealing the secret. The fundamental concept.",
    content: "<p>Imagine a cave with a door...</p>",
    author: create(AuthorSchema, {
      name: "Alex Rivera",
      avatar: "https://picsum.photos/100/100?random=6",
      role: "CTO",
    }),
    date: "Jan 10, 2024",
    readTime: "10 min read",
    tags: ["Cryptography", "ZK", "Fundamentals"],
    difficulty: Difficulty.INTERMEDIATE,
    category: Category.FUNDAMENTAL,
  }),
  create(ArticleSchema, {
    id: "zk-2",
    title: "The Math Behind ZK-SNARKs",
    excerpt: "Polynomials, modular arithmetic, and moon math.",
    content: "<p>Here comes the algebra...</p>",
    author: create(AuthorSchema, {
      name: "Alex Rivera",
      avatar: "https://picsum.photos/100/100?random=6",
      role: "CTO",
    }),
    date: "Jan 20, 2024",
    readTime: "20 min read",
    tags: ["Cryptography", "ZK", "Math"],
    difficulty: Difficulty.ADVANCED,
    category: Category.DEEP_DIVE,
    prerequisites: ["zk-1"],
  }),
  // --- DEMO DATA FOR 'WEB' UI ---
  create(ArticleSchema, {
    id: "poly-1",
    title: "The Polymath Guide to Digital Renaissance",
    excerpt:
      "Connecting the dots between Design, Engineering, Cryptography, and Psychology. A mega-guide for the modern builder.",
    content:
      "<p>The modern builder cannot afford to be a specialist in a silo...</p>",
    author: create(AuthorSchema, {
      name: "Sarah Jenkins",
      avatar: "https://picsum.photos/100/100?random=3",
      role: "Founder",
    }),
    date: "Feb 10, 2024",
    readTime: "25 min read",
    tags: ["Design", "Engineering", "Systems", "Future"],
    imageUrl: "https://picsum.photos/800/600?random=12",
    difficulty: Difficulty.ADVANCED,
    category: Category.DEEP_DIVE,
    prerequisites: ["101", "102", "1", "5", "7", "3", "zk-1"],
    relatedIds: ["2", "4", "6", "8", "9", "zk-2"],
  }),
];

export const learningPaths: LearningPath[] = [
  create(LearningPathSchema, {
    id: "path-design-systems",
    title: "Product Design Mastery",
    description:
      "A comprehensive curriculum taking you from visual fundamentals to advanced cognitive psychology.",
    difficulty: Difficulty.INTERMEDIATE,
    totalTime: "4 weeks",
    lastUpdated: "Oct 2023",
    updates: [],
    syllabus: [
      create(SyllabusNodeSchema, {
        id: "mod-eye",
        title: "Phase 1: The Eye",
        description: "Visual Hierarchy fundamentals.",
        type: NodeType.CORE,
        status: NodeStatus.STABLE,
        curatedArticleIds: ["101"],
        dynamicTags: ["Design", "Fundamentals"],
        children: [
          create(SyllabusNodeSchema, {
            id: "mod-mind",
            title: "Phase 2: The Mind",
            type: NodeType.CORE,
            status: NodeStatus.STABLE,
            curatedArticleIds: ["102"],
            children: [
              create(SyllabusNodeSchema, {
                id: "mod-app",
                title: "Phase 3: Application",
                type: NodeType.CORE,
                status: NodeStatus.STABLE,
                curatedArticleIds: ["1", "7", "4"],
              }),
            ],
          }),
        ],
      }),
    ],
  }),
  create(LearningPathSchema, {
    id: "path-zk-proofs",
    title: "Zero Knowledge Architecture",
    description:
      "From the cave allegory to deploying zk-rollups. A living syllabus for cryptographers.",
    difficulty: Difficulty.ADVANCED,
    totalTime: "8 weeks",
    lastUpdated: "Jan 2024",
    updates: [
      create(PathUpdateSchema, {
        date: "Jan 25, 2024",
        description: "Added zk-STARKs comparative analysis branch.",
        nodeId: "branch-stark",
      }),
      create(PathUpdateSchema, {
        date: "Jan 20, 2024",
        description: "Updated SNARKs math guide with new visualizers.",
        nodeId: "node-snark",
      }),
    ],
    syllabus: [
      create(SyllabusNodeSchema, {
        id: "node-basics",
        title: "The Fundamentals",
        description: 'Understanding the "Why" and "What" before the "How".',
        type: NodeType.CORE,
        status: NodeStatus.STABLE,
        curatedArticleIds: ["zk-1"],
        dynamicTags: ["ZK", "Fundamentals"],
        children: [
          create(SyllabusNodeSchema, {
            id: "node-math",
            title: 'The "Moon" Math',
            description: "Polynomials and Elliptic Curves.",
            type: NodeType.CORE,
            status: NodeStatus.STABLE,
            curatedArticleIds: [],
            dynamicTags: ["Math", "Cryptography"],
            children: [
              create(SyllabusNodeSchema, {
                id: "branch-split",
                title: "Protocol Specialization",
                description: "Choose your proving scheme.",
                type: NodeType.CORE,
                status: NodeStatus.STABLE,
                curatedArticleIds: [],
                children: [
                  create(SyllabusNodeSchema, {
                    id: "node-snark",
                    title: "zk-SNARKs",
                    description:
                      "Succinct Non-Interactive Arguments of Knowledge.",
                    type: NodeType.BRANCH,
                    status: NodeStatus.UPDATED,
                    curatedArticleIds: ["zk-2"],
                    dynamicTags: ["SNARK"],
                  }),
                  create(SyllabusNodeSchema, {
                    id: "branch-stark",
                    title: "zk-STARKs",
                    description: "Scalable Transparent Arguments of Knowledge.",
                    type: NodeType.BRANCH,
                    status: NodeStatus.NEW,
                    curatedArticleIds: [],
                    dynamicTags: ["STARK"],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  }),
];

export const quizzes: Quiz[] = [
  create(QuizSchema, {
    id: "q1",
    articleId: "1",
    title: "Cognitive Load Check",
    description: "Test your understanding of minimalism vs. functionality.",
    timeLimitSeconds: 30,
    questions: [
      create(QuizQuestionSchema, {
        id: "qq1",
        text: 'According to the article, what is the primary role of "white space"?',
        options: [
          "To reduce the amount of content on the page",
          "To act as an active design element creating structure",
          "To make the design look more expensive",
          "To ensure faster loading times",
        ],
        correctIndex: 1,
      }),
      create(QuizQuestionSchema, {
        id: "qq2",
        text: "What effectively replaces images in a minimalist hierarchy?",
        options: ["Colors", "Icons", "Bold Typography", "Animations"],
        correctIndex: 2,
      }),
    ],
  }),
  create(QuizSchema, {
    id: "q2",
    articleId: "2",
    title: "Hooks Mastery Challenge",
    description: "Are you using useMemo correctly?",
    timeLimitSeconds: 45,
    questions: [
      create(QuizQuestionSchema, {
        id: "qq3",
        text: "Why is wrapping everything in useMemo considered an anti-pattern?",
        options: [
          "It makes the code harder to read",
          "It consumes memory to store previous results",
          "It causes infinite loops",
          "React does not support it",
        ],
        correctIndex: 1,
      }),
      create(QuizQuestionSchema, {
        id: "qq4",
        text: 'What leads to "stale closures" in React hooks?',
        options: [
          "Using async functions",
          "Lying to the dependency array",
          "Using class components",
          "Importing CSS incorrectly",
        ],
        correctIndex: 1,
      }),
    ],
  }),
];
