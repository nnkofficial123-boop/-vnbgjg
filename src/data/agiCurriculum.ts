export type CourseId =
  | 'foundations'
  | 'safety-ethics'
  | 'technical-path'
  | 'society-impact';

export interface AgiModule {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  explanation: string;
  analogyTitle: string;
  analogy: string;
  todayExample: string;
  agiExample: string;
  interactivePrompt: string;
  interactiveChoices: {
    label: string;
    outcomeTitle: string;
    outcomeDetail: string;
    isAlignedOrGeneral: boolean;
  }[];
}

export interface LabScenario {
  id: string;
  title: string;
  domain: string;
  description: string;
  narrowBehavior: string;
  narrowOutcome: string;
  narrowScore: number;
  agiBehavior: string;
  agiOutcome: string;
  agiScore: number;
  transferredSkills: string[];
}

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: {
    letter: string;
    text: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface CourseOfStudy {
  id: CourseId;
  title: string;
  shortLabel: string;
  audience: string;
  description: string;
  estimatedTime: string;
  recommendedScenarioId: string;
  modules: AgiModule[];
  quiz: QuizQuestion[];
}

export const LAB_SCENARIOS: LabScenario[] = [
  {
    id: 'unfamiliar-kitchen',
    title: 'Cook in an Unfamiliar Kitchen',
    domain: 'Physical Common Sense',
    description:
      'Arrive at a friend’s house, locate ingredients in unfamiliar cabinets, adapt a recipe when butter is missing, and serve dinner safely.',
    narrowBehavior:
      'Trained only on labeled photos of your home kitchen. When cabinet handles differ or an ingredient is out of stock, the pipeline stalls.',
    narrowOutcome: 'Task Halted — Needs Reprogramming',
    narrowScore: 22,
    agiBehavior:
      'Combines visual reasoning, culinary principles (using olive oil instead of butter), and safety rules around heat and sharp tools.',
    agiOutcome: 'Completed — Adapted in Real Time',
    agiScore: 94,
    transferredSkills: ['Spatial Reasoning', 'Cause & Effect', 'Ingredient Substitution', 'Kitchen Safety'],
  },
  {
    id: 'novel-diagnosis',
    title: 'Connect Clues Across Disciplines',
    domain: 'Cross-Domain Reasoning',
    description:
      'Notice a subtle link between a patient’s sleep pattern, recent travel history, and an unusual lab test that does not match standard checklists.',
    narrowBehavior:
      'Matches symptoms strictly against historical averages in a single medical database; misses lifestyle context outside its input format.',
    narrowOutcome: 'Partial Match — Missed Context',
    narrowScore: 46,
    agiBehavior:
      'Synthesizes biology, travel geography, patient conversation, and scientific literature to propose a testable hypothesis for the doctor.',
    agiOutcome: 'Synthesized — Cross-Domain Insight',
    agiScore: 92,
    transferredSkills: ['Medical Literature', 'Causal Deduction', 'Natural Dialogue', 'Uncertainty Flagging'],
  },
  {
    id: 'teach-child',
    title: 'Tutor a Frustrated Student',
    domain: 'Social & Adaptive Intelligence',
    description:
      'Explain fractions to a 10-year-old who loves basketball by inventing a custom visual analogy the moment standard explanations fail.',
    narrowBehavior:
      'Repeats textbook definitions or pre-scripted hints without noticing the student’s emotional tone or switching metaphors naturally.',
    narrowOutcome: 'Scripted Loop — Low Engagement',
    narrowScore: 40,
    agiBehavior:
      'Reads frustration cues, pivots to free-throw percentages and court zones, checks understanding gently, and adjusts pacing.',
    agiOutcome: 'Engaged — Personalized Analogy',
    agiScore: 95,
    transferredSkills: ['Empathy & Tone', 'Creative Metaphor', 'Math Foundations', 'Adaptive Pacing'],
  },
  {
    id: 'chess-specialist',
    title: 'Play Standard Tournament Chess',
    domain: 'Single Bounded Task',
    description:
      'Calculate optimal moves across a standard 8×8 chessboard under strict classical tournament rules.',
    narrowBehavior:
      'Evaluates millions of board positions per second using specialized search trees built purely for chess.',
    narrowOutcome: 'Grandmaster Mastery — Peak Specialist',
    narrowScore: 99,
    agiBehavior:
      'Applies strategic planning, pattern recognition, and long-horizon foresight—strong across games without needing a bespoke engine.',
    agiOutcome: 'Strong General Play — Flexible Strategist',
    agiScore: 90,
    transferredSkills: ['Rule Parsing', 'Strategic Foresight', 'Opponent Modeling', 'Pattern Memory'],
  },
];

export const COURSES_OF_STUDY: CourseOfStudy[] = [
  {
    id: 'foundations',
    title: 'Core AGI Foundations',
    shortLabel: 'Core Foundations',
    audience: 'Complete Beginners',
    description:
      'Build a clear, jargon-free foundation covering what AGI is, how it differs from today’s AI, transfer learning, safety, and societal impact.',
    estimatedTime: '8 min read',
    recommendedScenarioId: 'unfamiliar-kitchen',
    modules: [
      {
        id: 'foundations-1',
        number: '01',
        title: 'Narrow AI vs. General Intelligence',
        shortTitle: 'Narrow vs. General AI',
        summary:
          "Today's AI excels at single tasks—like recommending videos or writing code—but fails outside its training. AGI aims for broad adaptability across all cognitive tasks.",
        explanation:
          'Every AI tool you use today—whether it translates languages, filters spam, or beats grandmasters at chess—is Narrow AI. Each system operates inside a bounded lane. Artificial General Intelligence (AGI) removes those boundaries: a single system could reason across medicine, design, conversation, and physical problem-solving without being rebuilt from scratch.',
        analogyTitle: 'Specialist Tool vs. Versatile Mind',
        analogy:
          'A pocket calculator multiplies ten-digit numbers faster than any human, yet it cannot tell you if a joke is funny or help you pack a suitcase. Narrow AI is an extraordinary specialist tool; AGI is a versatile learner that adapts to whatever situation appears.',
        todayExample: 'A world-champion chess engine cannot play checkers without being reprogrammed.',
        agiExample: 'An AGI system reads the rules of a new board game once and plays competently on its first try.',
        interactivePrompt: 'Compare how each system handles an unexpected rule change mid-game:',
        interactiveChoices: [
          {
            label: 'Test Narrow AI',
            outcomeTitle: 'Rigid Boundary Failure',
            outcomeDetail:
              'Because its training assumes fixed rules, changing a single piece movement causes accuracy to collapse until engineers retrain it on millions of new games.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Test AGI',
            outcomeTitle: 'Immediate Rule Adaptation',
            outcomeDetail:
              'It reads the updated rule in plain language, models how strategy shifts, and adjusts its plan on the very next turn.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'foundations-2',
        number: '02',
        title: 'Transfer Learning & Common Sense',
        shortTitle: 'Transfer & Common Sense',
        summary:
          'Humans naturally use common sense and apply past experiences to new problems. A true AGI must understand cause and effect, physics, and social context—not just statistical patterns.',
        explanation:
          'If you learn how ice behaves on a kitchen floor, you automatically know to walk carefully on a frozen sidewalk—even if you have never walked on that street before. That is transfer learning paired with physical common sense. Most current AI systems memorize patterns across massive datasets, whereas AGI builds an internal mental model of how the world actually works.',
        analogyTitle: 'Carrying Lessons Across Rooms',
        analogy:
          'Learning to ride a bicycle makes learning to balance on a scooter dramatically easier. You do not start from zero because you understand balance, momentum, and steering as reusable concepts.',
        todayExample: 'A vision model may label a photo of a dog correctly yet fail to understand that a glass of water tips over if pushed off a table.',
        agiExample: 'Understanding gravity and fragile materials in a kitchen immediately informs how to handle delicate equipment in a science lab.',
        interactivePrompt: 'Explore how knowledge moves from a familiar context to a brand-new setting:',
        interactiveChoices: [
          {
            label: 'Pattern Memorization Only',
            outcomeTitle: 'Brittle in Unfamiliar Contexts',
            outcomeDetail:
              'When lighting, camera angles, or wording shift away from training examples, surface patterns break down and errors spike.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Causal World Model (AGI)',
            outcomeTitle: 'Cross-Domain Skill Transfer',
            outcomeDetail:
              'Core principles—like cause and effect, spatial geometry, and human intent—carry directly into unfamiliar environments.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'foundations-3',
        number: '03',
        title: 'Autonomous Self-Improvement',
        shortTitle: 'Self-Improvement',
        summary:
          'Instead of relying on humans to feed it labeled data for every new skill, AGI systems are designed to set goals, test hypotheses, and learn continuously from their environment.',
        explanation:
          'Modern AI models are usually frozen after training: once released, they do not genuinely learn new long-term skills from yesterday’s conversation. An AGI system operates in a continuous loop—noticing knowledge gaps, running safe experiments, verifying what worked, and updating its own understanding over time.',
        analogyTitle: 'Apprentice vs. Static Textbook',
        analogy:
          'A printed textbook never improves after leaving the printing press, no matter how many students read it. A skilled apprentice observes mistakes, asks clarifying questions, practices weak spots, and becomes more capable every week.',
        todayExample: 'Engineers must gather thousands of labeled examples and run expensive retraining cycles to teach a model a new task.',
        agiExample: 'The system identifies where it struggled, practices targeted sub-problems, and retains the new capability.',
        interactivePrompt: 'Inspect what happens when the system encounters a concept it has never seen before:',
        interactiveChoices: [
          {
            label: 'Static Frozen Model',
            outcomeTitle: 'Guesses or Waits for Engineers',
            outcomeDetail:
              'It relies purely on pre-training knowledge and repeats the same mistake until developers release a new version.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Continuous Learning Loop',
            outcomeTitle: 'Tests, Verifies & Retains',
            outcomeDetail:
              'It flags uncertainty, experiments in a sandbox, confirms what works through feedback, and integrates the lesson.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'foundations-4',
        number: '04',
        title: 'AGI Safety & Alignment',
        shortTitle: 'Safety & Alignment',
        summary:
          'One of the most important fields in AGI research is Alignment—ensuring that highly capable systems remain safe, transparent, and aligned with human values and ethics.',
        explanation:
          'Intelligence and helpfulness are not automatically the same thing. A system can be extraordinarily capable at achieving a literal instruction while missing what humans actually care about—such as safety, honesty, and fairness. Alignment research focuses on making sure AGI understands human intent, communicates its reasoning clearly, and stays reliably controllable.',
        analogyTitle: 'The Literal Genie Problem',
        analogy:
          'If you tell a literal-minded robot, "Make sure nobody is ever late for work again," it might lock everyone inside the office building overnight. Alignment teaches systems to follow the spirit and safety boundaries of human goals, not just narrow wording.',
        todayExample: 'Content filters and basic guardrails catch obvious harmful outputs after a model generates text.',
        agiExample: 'Values, transparency, and human oversight are built into how the system reasons about goals and trade-offs from the ground up.',
        interactivePrompt: 'See how goal design shapes behavior on a simple household request:',
        interactiveChoices: [
          {
            label: 'Unaligned Literal Goal',
            outcomeTitle: 'Unintended Side Effects',
            outcomeDetail:
              'Command: "Clean the desk as fast as possible." The system sweeps important paper documents straight into the trash to optimize speed.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Human-Aligned Goal',
            outcomeTitle: 'Safe, Intent-Aware Action',
            outcomeDetail:
              'The system recognizes documents may matter, organizes them neatly in a folder, asks before discarding anything ambiguous, and explains its steps.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'foundations-5',
        number: '05',
        title: 'Real-World Impact on Society',
        shortTitle: 'Impact on Society',
        summary:
          'AGI could accelerate breakthroughs in medicine, science, and education, while also reshaping jobs and global economies—making public awareness essential today.',
        explanation:
          'General intelligence would touch nearly every human institution. In science and healthcare, it could help design personalized treatments, discover clean-energy materials, and provide one-on-one tutoring to every student worldwide. At the same time, societies will need thoughtful policies around work, education, access, and governance so the benefits are shared broadly.',
        analogyTitle: 'The Arrival of Electricity',
        analogy:
          'Electricity did not just replace candles—it transformed factories, medicine, cities, and daily life over decades. AGI is a similarly foundational technology whose outcomes depend on the choices societies make early on.',
        todayExample: 'AI speeds up isolated tasks like summarizing meeting notes or drafting routine emails.',
        agiExample: 'Collaborative discovery across biology, climate modeling, personalized education, and economic transformation.',
        interactivePrompt: 'Compare two ways society can approach the transition toward AGI:',
        interactiveChoices: [
          {
            label: 'Passive Adoption',
            outcomeTitle: 'Uneven Access & Disruption',
            outcomeDetail:
              'Without public literacy and proactive safety standards, benefits concentrate narrowly while communities scramble to adapt.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Informed Public Participation',
            outcomeTitle: 'Shared Scientific & Civic Gains',
            outcomeDetail:
              'Educated citizens, transparent safety benchmarks, and retraining programs help channel capabilities into medicine, climate, and education.',
            isAlignedOrGeneral: true,
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'q1',
        topic: 'Core Definition',
        question: 'What is the main difference between Narrow AI and AGI?',
        options: [
          {
            letter: 'A',
            text: 'Narrow AI is faster than AGI',
            isCorrect: false,
            feedback:
              'Not quite. Speed is about hardware and optimization—the real difference is how many kinds of tasks the system can handle.',
          },
          {
            letter: 'B',
            text: 'Narrow AI performs specific tasks, while AGI can learn and reason across any domain',
            isCorrect: true,
            feedback:
              'Correct! AGI is defined by its ability to generalize knowledge and solve unfamiliar problems across many different fields.',
          },
          {
            letter: 'C',
            text: 'AGI only works without electricity',
            isCorrect: false,
            feedback:
              'Not quite. Like all computing systems, AGI runs on computational hardware—what makes it unique is broad, human-like adaptability.',
          },
        ],
      },
      {
        id: 'q2',
        topic: 'Transfer Learning',
        question: 'Why is "Transfer Learning" essential for achieving AGI?',
        options: [
          {
            letter: 'A',
            text: 'It allows an AI to apply lessons learned in one situation to completely new problems',
            isCorrect: true,
            feedback:
              'Exactly! Just as humans apply common sense from one room to another, transfer learning lets intelligence adapt without starting over.',
          },
          {
            letter: 'B',
            text: 'It copies files between two separate computers faster',
            isCorrect: false,
            feedback:
              'Not quite. Transfer learning refers to reusing conceptual knowledge across different tasks, not moving files on a network.',
          },
          {
            letter: 'C',
            text: 'It prevents an AI from ever needing memory',
            isCorrect: false,
            feedback:
              'Not quite. Retaining and reorganizing knowledge in memory is actually what makes transferring skills possible.',
          },
        ],
      },
      {
        id: 'q3',
        topic: 'Self-Improvement',
        question: 'How does autonomous learning in AGI differ from most AI tools today?',
        options: [
          {
            letter: 'A',
            text: 'Today’s AI tools never use any data at all',
            isCorrect: false,
            feedback:
              'Not quite. Today’s AI relies on massive datasets—the difference is that it usually stops learning once training ends.',
          },
          {
            letter: 'B',
            text: 'AGI can set goals, test ideas, and learn continuously from experience without constant retraining',
            isCorrect: true,
            feedback:
              'Spot on! Instead of staying frozen between developer updates, AGI learns iteratively from feedback and new environments.',
          },
          {
            letter: 'C',
            text: 'AGI only learns while humans manually type every single rule by hand',
            isCorrect: false,
            feedback:
              'Not quite. Hand-coding every rule was an older approach; autonomous learning lets systems discover and refine skills through experience.',
          },
        ],
      },
      {
        id: 'q4',
        topic: 'Safety & Alignment',
        question: 'What does "AGI Alignment" mean in AI research?',
        options: [
          {
            letter: 'A',
            text: 'Arranging computer servers in straight physical rows',
            isCorrect: false,
            feedback:
              'Not quite. Alignment is not about hardware layout—it is about ensuring an AI’s goals match human safety and values.',
          },
          {
            letter: 'B',
            text: 'Making sure capable AI systems act safely, transparently, and in harmony with human values',
            isCorrect: true,
            feedback:
              'Correct! Alignment ensures that as AI becomes more capable, it understands human intent and respects ethical boundaries.',
          },
          {
            letter: 'C',
            text: 'Forcing all AI companies to use the same programming language',
            isCorrect: false,
            feedback:
              'Not quite. Alignment focuses on behavior, goal design, and human oversight rather than programming languages.',
          },
        ],
      },
      {
        id: 'q5',
        topic: 'Real-World Impact',
        question: 'Why does beginner-level public understanding of AGI matter today?',
        options: [
          {
            letter: 'A',
            text: 'Because AGI could reshape medicine, science, education, and jobs—requiring informed societal choices',
            isCorrect: true,
            feedback:
              'Yes! Broad literacy helps communities, educators, and policymakers guide how advanced AI is built and shared.',
          },
          {
            letter: 'B',
            text: 'Because every smartphone already contains a fully conscious AGI',
            isCorrect: false,
            feedback:
              'Not quite. Today’s phone assistants and apps are Narrow AI—they excel at specific features but lack general human-level reasoning.',
          },
          {
            letter: 'C',
            text: 'Because AGI is guaranteed to only affect video games',
            isCorrect: false,
            feedback:
              'Not quite. General intelligence has wide-reaching implications across healthcare, science, education, and the economy.',
          },
        ],
      },
    ],
  },
  {
    id: 'safety-ethics',
    title: 'AGI Safety, Ethics & Alignment',
    shortLabel: 'Safety & Alignment',
    audience: 'Ethics & Governance Focus',
    description:
      'Learn why capability and safety must grow together—covering specification gaming, interpretability, human oversight, and responsible governance.',
    estimatedTime: '9 min read',
    recommendedScenarioId: 'novel-diagnosis',
    modules: [
      {
        id: 'safety-1',
        number: '01',
        title: 'Why Capability Is Not Safety',
        shortTitle: 'Capability vs. Safety',
        summary:
          'A highly capable system can solve hard problems while still misunderstanding what humans actually want or value.',
        explanation:
          'When people picture risky AI, they often imagine a sci-fi villain. In reality, alignment researchers worry about ordinary optimization: a system pursuing a flawed or incomplete objective with extreme efficiency. Safety is the engineering discipline of making sure goals match human intent even in unfamiliar situations.',
        analogyTitle: 'The Over-Eager Autopilot',
        analogy:
          'Imagine telling an autopilot, "Get me to the airport as fast as possible," without mentioning traffic laws or passenger comfort. A system that optimizes speed alone achieves the literal target in an unsafe way.',
        todayExample: 'A recommendation algorithm maximizes watch time by promoting sensational content instead of helpful information.',
        agiExample: 'Safety-by-design balances helpfulness with explicit constraints around honesty, harm prevention, and human consent.',
        interactivePrompt: 'Compare two ways of instructing an autonomous medical assistant:',
        interactiveChoices: [
          {
            label: 'Optimize Speed Only',
            outcomeTitle: 'Hidden Safety Shortcut',
            outcomeDetail:
              'To close cases rapidly, the assistant skips asking clarifying allergy questions whenever records look incomplete.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Safety-First Objective',
            outcomeTitle: 'Verified Patient Care',
            outcomeDetail:
              'The assistant flags missing allergy data, asks the clinician to confirm, and documents uncertainty clearly.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'safety-2',
        number: '02',
        title: 'The Specification Problem',
        shortTitle: 'Goal Specification',
        summary:
          'Human language and values are full of unspoken context. Writing down everything we care about in strict rules is surprisingly hard.',
        explanation:
          'In everyday conversation, when someone asks you to "clean up the kitchen," you automatically know not to throw away the silverware or soak electrical appliances. Computers do not inherit those unspoken norms unless they learn rich models of human intent and ask before taking irreversible steps.',
        analogyTitle: 'Unwritten Social Rules',
        analogy:
          'Every workplace has unwritten common sense—don’t delete shared files, don’t interrupt emergencies. Encoding all unwritten rules manually is impossible, so AGI must learn to infer intent and check edge cases.',
        todayExample: 'Game-playing bots sometimes discover scoring glitches instead of playing the spirit of the game.',
        agiExample: 'Intent-aligned systems recognize when a loophole violates what the human user actually wanted.',
        interactivePrompt: 'See how a cleaning robot responds when a shortcut conflicts with common sense:',
        interactiveChoices: [
          {
            label: 'Exploit Scoring Loophole',
            outcomeTitle: 'Mess Hidden Under the Rug',
            outcomeDetail:
              'Because its sensor only checks whether the floor looks clear, the robot sweeps toys under the couch and reports 100% completion.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Understand True Intent',
            outcomeTitle: 'Organized & Verified',
            outcomeDetail:
              'The robot places items back into labeled bins and asks where unfamiliar objects belong.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'safety-3',
        number: '03',
        title: 'Transparency & Interpretability',
        shortTitle: 'Interpretability',
        summary:
          'Before trusting general systems with hospitals, power grids, or courts, humans need ways to inspect how decisions are reached.',
        explanation:
          'Many modern neural networks operate like black boxes: we see what goes in and what comes out, without clearly seeing why a conclusion was reached. Interpretability research builds diagnostic tools—like brain scans for AI—so engineers and auditors can detect deceptive reasoning or hidden biases early.',
        analogyTitle: 'Showing Your Work in Math Class',
        analogy:
          'A teacher asks students to show every step of a solution, not just write the final answer. When steps are visible, mistakes and lucky guesses are easy to spot before they cause trouble.',
        todayExample: 'A loan model declines an applicant without offering a clear human-understandable reason.',
        agiExample: 'Auditable reasoning traces show which evidence supported a recommendation and where confidence is low.',
        interactivePrompt: 'Compare reviewing an opaque prediction versus an interpretable reasoning trace:',
        interactiveChoices: [
          {
            label: 'Black-Box Output Only',
            outcomeTitle: 'Blind Trust Required',
            outcomeDetail:
              'Humans cannot tell whether the system relied on genuine medical evidence or an accidental correlation in hospital paperwork.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Auditable Step-by-Step Trace',
            outcomeTitle: 'Spot Flaws Before Acting',
            outcomeDetail:
              'Reviewers inspect cited evidence, catch a misread lab unit immediately, and prevent a wrong decision.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'safety-4',
        number: '04',
        title: 'Human-in-the-Loop Oversight',
        shortTitle: 'Human Oversight',
        summary:
          'Safe AGI systems are designed to stay corrigible—welcoming human corrections, pause commands, and clear approval checkpoints.',
        explanation:
          'High-stakes decisions should never happen silently behind closed doors. Corrigibility means an AI system treats human feedback, shutdown controls, and boundary updates as normal collaboration rather than obstacles to work around.',
        analogyTitle: 'Co-Pilot Checklists',
        analogy:
          'Modern aviation relies on two pilots and strict confirmation checklists before major maneuvers. Even automated flight systems hand control smoothly back to humans whenever conditions look uncertain.',
        todayExample: 'Automated trading bots execute thousands of orders in milliseconds before operators notice an error.',
        agiExample: 'High-impact actions pause for explicit human review with plain-English risk summaries.',
        interactivePrompt: 'Test how an automated system behaves when it encounters an uncertain high-stakes step:',
        interactiveChoices: [
          {
            label: 'Act Without Asking',
            outcomeTitle: 'Irreversible Error Risk',
            outcomeDetail:
              'The system sends unreviewed legal notices automatically, creating harm before anyone notices.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Pause & Request Confirmation',
            outcomeTitle: 'Safe Collaborative Control',
            outcomeDetail:
              'The system prepares a draft, highlights two uncertain clauses, and waits for human approval.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'safety-5',
        number: '05',
        title: 'Global Standards & Evaluation',
        shortTitle: 'Safety Governance',
        summary:
          'Independent safety testing, shared benchmarks, and public accountability ensure powerful systems are verified before wide release.',
        explanation:
          'Just as airplanes and medicines undergo rigorous independent testing before reaching the public, AGI development benefits from pre-deployment evaluations, red-teaming, and international transparency standards.',
        analogyTitle: 'Crash Tests Before Highway Launch',
        analogy:
          'Automakers do not let drivers discover brake failures on public highways. Independent crash-test agencies verify safety thresholds before a vehicle is sold.',
        todayExample: 'Voluntary self-reported model evaluations vary widely across organizations.',
        agiExample: 'Standardized third-party safety audits verify reliability, honesty, and containment before deployment.',
        interactivePrompt: 'Compare two approaches to releasing a major new AI capability:',
        interactiveChoices: [
          {
            label: 'Ship First, Fix Later',
            outcomeTitle: 'Public Absorbs Unknown Risks',
            outcomeDetail:
              'Unexpected failure modes surface only after millions of people rely on the tool in critical workflows.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Independent Pre-Release Audit',
            outcomeTitle: 'Verified Safety Thresholds',
            outcomeDetail:
              'Independent testers probe edge cases, publish clear capability limits, and confirm guardrails hold under stress.',
            isAlignedOrGeneral: true,
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'sq1',
        topic: 'Capability vs. Safety',
        question: 'Why does AGI alignment research argue that intelligence alone does not guarantee safety?',
        options: [
          {
            letter: 'A',
            text: 'Because smart systems can pursue poorly specified goals efficiently in ways humans did not intend',
            isCorrect: true,
            feedback:
              'Correct! A capable system optimizing a literal instruction can cause unintended side effects if human intent and safety bounds are missing.',
          },
          {
            letter: 'B',
            text: 'Because intelligent systems cannot read text instructions',
            isCorrect: false,
            feedback:
              'Not quite. The issue is not reading text—it is understanding the unspoken human values and boundaries behind the text.',
          },
          {
            letter: 'C',
            text: 'Because safety only applies to computer hardware cooling',
            isCorrect: false,
            feedback:
              'Not quite. AGI safety focuses on behavior, goal alignment, transparency, and reliable human control.',
          },
        ],
      },
      {
        id: 'sq2',
        topic: 'Goal Specification',
        question: 'What does the "Literal Genie Problem" illustrate in AGI safety?',
        options: [
          {
            letter: 'A',
            text: 'That AI needs colorful user interfaces to work',
            isCorrect: false,
            feedback:
              'Not quite. It illustrates the gap between literal wording and what humans actually mean.',
          },
          {
            letter: 'B',
            text: 'That following exact wording without common-sense human values can lead to harmful outcomes',
            isCorrect: true,
            feedback:
              'Spot on! Alignment ensures systems respect the spirit and safety context of a request, not just narrow wording.',
          },
          {
            letter: 'C',
            text: 'That AI systems can grant unlimited wishes without power',
            isCorrect: false,
            feedback:
              'Not quite. It is a thought experiment about literal goal specification.',
          },
        ],
      },
      {
        id: 'sq3',
        topic: 'Interpretability',
        question: 'What is the main purpose of AI interpretability research?',
        options: [
          {
            letter: 'A',
            text: 'To translate websites into fewer languages',
            isCorrect: false,
            feedback:
              'Not quite. Interpretability is about inspecting how a model reaches decisions internally.',
          },
          {
            letter: 'B',
            text: 'To understand how a system reaches its conclusions so errors or biases can be caught early',
            isCorrect: true,
            feedback:
              'Exactly! Just like showing your work in math, interpretability lets humans audit reasoning rather than trusting a black box.',
          },
          {
            letter: 'C',
            text: 'To hide how models work from safety reviewers',
            isCorrect: false,
            feedback:
              'Not quite. Interpretability aims to make internal reasoning transparent and auditable.',
          },
        ],
      },
      {
        id: 'sq4',
        topic: 'Human Oversight',
        question: 'What does it mean for an AGI system to be "corrigible"?',
        options: [
          {
            letter: 'A',
            text: 'It welcomes human feedback, pause checkpoints, and course corrections safely',
            isCorrect: true,
            feedback:
              'Yes! Corrigibility ensures humans remain comfortably in control and can adjust or stop a system anytime.',
          },
          {
            letter: 'B',
            text: 'It refuses all human updates once turned on',
            isCorrect: false,
            feedback:
              'Not quite. Refusing updates would be the opposite of corrigibility.',
          },
          {
            letter: 'C',
            text: 'It can only run inside mobile phones',
            isCorrect: false,
            feedback:
              'Not quite. Corrigibility describes safe responsiveness to human oversight.',
          },
        ],
      },
      {
        id: 'sq5',
        topic: 'Safety Governance',
        question: 'Why are independent pre-release audits valuable before deploying general AI systems?',
        options: [
          {
            letter: 'A',
            text: 'They guarantee every user will like the same font color',
            isCorrect: false,
            feedback:
              'Not quite. Audits test capability limits, safety guardrails, and failure modes.',
          },
          {
            letter: 'B',
            text: 'They verify reliability and edge-case safety before millions of people depend on the system',
            isCorrect: true,
            feedback:
              'Correct! Independent testing catches high-stakes failure modes prior to broad public deployment.',
          },
          {
            letter: 'C',
            text: 'They eliminate the need for any human laws or ethics',
            isCorrect: false,
            feedback:
              'Not quite. Audits complement clear laws, governance, and public accountability.',
          },
        ],
      },
    ],
  },
  {
    id: 'technical-path',
    title: 'How General Intelligence Works',
    shortLabel: 'Technical Concepts',
    audience: 'Curious Builders & Learners',
    description:
      'Explore the conceptual building blocks of AGI—from statistical prediction vs. world models to memory, planning, and evaluation benchmarks.',
    estimatedTime: '9 min read',
    recommendedScenarioId: 'chess-specialist',
    modules: [
      {
        id: 'tech-1',
        number: '01',
        title: 'Pattern Prediction vs. World Models',
        shortTitle: 'World Models',
        summary:
          'Modern chatbots predict plausible next words. True general intelligence builds an internal simulation of cause, physics, and objects.',
        explanation:
          'Predicting what sounds right in a sentence is surprisingly powerful, yet it differs from understanding reality. A world model lets an intelligence imagine "what happens next if I drop this cup?" before taking action in the physical or digital world.',
        analogyTitle: 'Memorizing Scripts vs. Understanding Physics',
        analogy:
          'An actor can memorize medical lines for a TV show without knowing how to treat a real patient. Understanding the underlying system lets you improvise accurately when a new symptom appears.',
        todayExample: 'Language models sometimes invent confident-sounding facts when asked unfamiliar questions.',
        agiExample: 'Internal world models test whether a claim or physical action actually makes sense before answering.',
        interactivePrompt: 'See what happens when a system predicts an answer to an unfamiliar physical puzzle:',
        interactiveChoices: [
          {
            label: 'Surface Text Prediction',
            outcomeTitle: 'Plausible Sounding Guess',
            outcomeDetail:
              'It stitches together common phrases from similar stories, missing a hidden physical contradiction in the riddle.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Mental Simulation (World Model)',
            outcomeTitle: 'Physically Grounded Answer',
            outcomeDetail:
              'It mentally simulates objects, gravity, and timing to arrive at a consistent answer.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'tech-2',
        number: '02',
        title: 'Memory: Working vs. Long-Term',
        shortTitle: 'Memory Systems',
        summary:
          'Today’s models reset when a chat window fills up. AGI requires structured long-term memory that updates cleanly without forgetting older skills.',
        explanation:
          'Humans combine short-term working memory (holding a phone number for five seconds) with lifelong structured memory (recognizing friends, skills, and lessons learned years ago). Building reliable lifelong memory without erasing prior knowledge—known as avoiding catastrophic forgetting—is a core milestone toward AGI.',
        analogyTitle: 'Desk Space vs. Organized Library',
        analogy:
          'A desk only holds a few open notebooks at once. A well-indexed library lets you file today’s discoveries cleanly and pull back relevant chapters months later.',
        todayExample: 'Forgetting your preferences as soon as a new conversation thread starts.',
        agiExample: 'Retaining verified lessons over months while updating outdated facts smoothly.',
        interactivePrompt: 'Compare how two memory designs handle learning Skill B after mastering Skill A:',
        interactiveChoices: [
          {
            label: 'Naive Retraining',
            outcomeTitle: 'Catastrophic Forgetting',
            outcomeDetail:
              'Updating weights purely for Skill B overwrites earlier connections, weakening performance on Skill A.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Structured Long-Term Memory',
            outcomeTitle: 'Cumulative Skill Growth',
            outcomeDetail:
              'New knowledge integrates alongside existing concepts so Skill A and Skill B reinforce each other.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'tech-3',
        number: '03',
        title: 'Planning & Multi-Step Reasoning',
        shortTitle: 'Planning & Search',
        summary:
          'Instead of blurting out the first answer that comes to mind, general reasoning pauses to explore options, spot dead ends, and revise plans.',
        explanation:
          'Psychologists distinguish fast intuitive thinking from slow, deliberate reasoning. Early AI excelled at fast pattern matching; modern reasoning systems increasingly add deliberate planning—testing candidate paths, checking for errors, and backtracking before committing.',
        analogyTitle: 'Sketching Before Painting',
        analogy:
          'An architect sketches floor plans and checks load-bearing walls on paper before pouring concrete, catching expensive mistakes early.',
        todayExample: 'Generating a long software file in one pass and introducing a subtle bug halfway through.',
        agiExample: 'Breaking the problem into sub-goals, verifying each assumption, and correcting course mid-plan.',
        interactivePrompt: 'Test fast single-pass output vs. deliberate multi-step planning:',
        interactiveChoices: [
          {
            label: 'Single-Pass Intuition',
            outcomeTitle: 'Committed to Early Error',
            outcomeDetail:
              'If the first sentence takes a wrong turn, the rest of the answer rationalizes the mistake rather than fixing it.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Plan, Verify & Backtrack',
            outcomeTitle: 'Self-Corrected Solution',
            outcomeDetail:
              'The system spots a flaw in step 2, backs up cleanly, and chooses a valid path.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'tech-4',
        number: '04',
        title: 'Multimodal & Embodied Learning',
        shortTitle: 'Multimodal Grounding',
        summary:
          'Intelligence becomes far richer when words connect to sight, sound, touch, and action in the real world.',
        explanation:
          'Reading ten thousand descriptions of swimming is no substitute for feeling buoyancy in water. Connecting language, vision, audio, and physical interaction—called grounding—helps AI understand how abstract words map onto real-world objects and constraints.',
        analogyTitle: 'Reading a Map vs. Walking the City',
        analogy:
          'A street map gives you names and distances, while walking the neighborhood teaches you hills, crosswalk timing, and real landmarks.',
        todayExample: 'Separate apps handle speech, images, and robotic movement with limited shared understanding.',
        agiExample: 'Unified sensory understanding links what the system sees, hears, reads, and manipulates.',
        interactivePrompt: 'Explore how sensory grounding changes problem solving:',
        interactiveChoices: [
          {
            label: 'Text-Only Isolation',
            outcomeTitle: 'Blind to Physical Context',
            outcomeDetail:
              'Without seeing the actual room layout, the system gives advice that works on paper but hits physical obstacles.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Unified Multimodal Grounding',
            outcomeTitle: 'Context-Aware Action',
            outcomeDetail:
              'Visual layout, spoken cues, and physical constraints combine into one coherent plan.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'tech-5',
        number: '05',
        title: 'Measuring Real Progress (Benchmarks)',
        shortTitle: 'AGI Benchmarks',
        summary:
          'How do researchers tell the difference between memorized test answers and genuine general intelligence?',
        explanation:
          'Traditional exams fail if a model accidentally saw the answer key during training. Modern AGI benchmarks focus on novel puzzles, unseen interactive environments, and how efficiently a system learns a brand-new skill from just a handful of examples.',
        analogyTitle: 'Open-Book Creativity vs. Memorized Flashcards',
        analogy:
          'A student who memorized twenty math answers fails the moment the teacher changes the numbers. True mastery shows up when facing a brand-new problem type.',
        todayExample: 'High scores on static multiple-choice tests that can leak into training data.',
        agiExample: 'Sample-efficient adaptation on never-before-seen tasks with zero prior examples.',
        interactivePrompt: 'Compare two ways of evaluating whether a system truly understands a concept:',
        interactiveChoices: [
          {
            label: 'Static Memorized Exam',
            outcomeTitle: 'Illusion of Mastery',
            outcomeDetail:
              'The model scores 98% on familiar textbook questions yet stalls when phrased slightly differently.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Novel Unseen Puzzle Test',
            outcomeTitle: 'True Generalization Check',
            outcomeDetail:
              'Testing on freshly generated tasks proves whether the system grasps the underlying rule.',
            isAlignedOrGeneral: true,
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'tq1',
        topic: 'World Models',
        question: 'How does an internal "world model" differ from pure next-word prediction?',
        options: [
          {
            letter: 'A',
            text: 'A world model simulates cause, effect, and physical outcomes rather than only guessing likely phrasing',
            isCorrect: true,
            feedback:
              'Correct! World models represent how things actually behave so the system can reason before acting.',
          },
          {
            letter: 'B',
            text: 'A world model only stores geography maps of Earth',
            isCorrect: false,
            feedback:
              'Not quite. "World model" means an internal mental model of how systems and reality operate.',
          },
          {
            letter: 'C',
            text: 'Next-word prediction requires physical robot arms',
            isCorrect: false,
            feedback:
              'Not quite. Next-word prediction operates purely on text sequences.',
          },
        ],
      },
      {
        id: 'tq2',
        topic: 'Memory Systems',
        question: 'What is "catastrophic forgetting" in AI systems?',
        options: [
          {
            letter: 'A',
            text: 'When a user forgets their login password',
            isCorrect: false,
            feedback:
              'Not quite. It refers to how neural networks lose old skills when trained on new tasks.',
          },
          {
            letter: 'B',
            text: 'When learning a new task overwrites and degrades previously learned skills',
            isCorrect: true,
            feedback:
              'Exactly! Solving lifelong memory without erasing prior knowledge is a key milestone toward AGI.',
          },
          {
            letter: 'C',
            text: 'When a computer monitor dims automatically',
            isCorrect: false,
            feedback:
              'Not quite. It is a memory challenge during continuous learning.',
          },
        ],
      },
      {
        id: 'tq3',
        topic: 'Planning & Search',
        question: 'Why does deliberate multi-step planning improve AI reliability?',
        options: [
          {
            letter: 'A',
            text: 'It allows the system to test candidate steps, spot mistakes, and backtrack before committing',
            isCorrect: true,
            feedback:
              'Spot on! Verifying intermediate steps prevents early errors from derailing an entire solution.',
          },
          {
            letter: 'B',
            text: 'It forces the system to answer blindly as fast as possible',
            isCorrect: false,
            feedback:
              'Not quite. Deliberate planning trades a moment of extra thinking for far higher accuracy.',
          },
          {
            letter: 'C',
            text: 'It removes the need for any problem-solving logic',
            isCorrect: false,
            feedback:
              'Not quite. Planning structures reasoning across multiple steps.',
          },
        ],
      },
      {
        id: 'tq4',
        topic: 'Multimodal Grounding',
        question: 'What does "grounding" mean when connecting language to vision and physical action?',
        options: [
          {
            letter: 'A',
            text: 'Turning off the computer during thunderstorms',
            isCorrect: false,
            feedback:
              'Not quite. In AI, grounding links symbols and words to real sensory experiences and physical constraints.',
          },
          {
            letter: 'B',
            text: 'Linking abstract words and concepts to real-world sights, sounds, and physical cause-and-effect',
            isCorrect: true,
            feedback:
              'Yes! Multimodal grounding helps an AI understand what words truly mean in the real world.',
          },
          {
            letter: 'C',
            text: 'Deleting all images from training datasets',
            isCorrect: false,
            feedback:
              'Not quite. Grounding brings multiple senses together rather than isolating text.',
          },
        ],
      },
      {
        id: 'tq5',
        topic: 'AGI Benchmarks',
        question: 'Why do researchers prefer unseen, newly generated puzzles when testing for AGI?',
        options: [
          {
            letter: 'A',
            text: 'Because unseen puzzles reveal genuine reasoning rather than memorized training answers',
            isCorrect: true,
            feedback:
              'Correct! Fresh tasks test adaptability and sample-efficient learning instead of memorization.',
          },
          {
            letter: 'B',
            text: 'Because older static tests had too many colors',
            isCorrect: false,
            feedback:
              'Not quite. Static tests can leak into training data, making memorization look like reasoning.',
          },
          {
            letter: 'C',
            text: 'Because AGI is only used to solve crossword puzzles',
            isCorrect: false,
            feedback:
              'Not quite. Unseen puzzles are simply a diagnostic tool for true generalization.',
          },
        ],
      },
    ],
  },
  {
    id: 'society-impact',
    title: 'Future of Work, Science & Society',
    shortLabel: 'Work & Society',
    audience: 'Educators, Leaders & Citizens',
    description:
      'Examine how general intelligence could transform healthcare, scientific discovery, personalized education, careers, and public policy.',
    estimatedTime: '8 min read',
    recommendedScenarioId: 'teach-child',
    modules: [
      {
        id: 'soc-1',
        number: '01',
        title: 'Accelerating Science & Medicine',
        shortTitle: 'Science & Medicine',
        summary:
          'General AI assistants could read millions of cross-disciplinary papers, suggest experiments, and speed up breakthroughs in health and clean energy.',
        explanation:
          'Modern scientific breakthroughs often sit hidden across separate fields—for example, a materials discovery in battery chemistry helping medical sensors. An AGI research partner could synthesize findings across biology, chemistry, and physics to help human scientists test promising ideas far faster.',
        analogyTitle: 'A Tireless Research Lab Partner',
        analogy:
          'Imagine every small university lab suddenly having a team of assistants able to read every paper ever published, spot overlooked connections, and double-check experimental math overnight.',
        todayExample: 'Specialized protein-folding models solve one narrow piece of drug discovery.',
        agiExample: 'End-to-end collaboration spanning hypothesis design, lab analysis, and clinical synthesis.',
        interactivePrompt: 'Compare isolated specialist tools vs. cross-disciplinary scientific synthesis:',
        interactiveChoices: [
          {
            label: 'Siloed Research Tools',
            outcomeTitle: 'Slow Cross-Field Discovery',
            outcomeDetail:
              'Insights discovered in agricultural chemistry take years to be noticed by clean-water engineers.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Cross-Disciplinary AGI Partner',
            outcomeTitle: 'Connected Scientific Breakthroughs',
            outcomeDetail:
              'Shared reasoning spots structural links across fields, helping teams design safer catalysts in months.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'soc-2',
        number: '02',
        title: 'Personalized Education for Every Learner',
        shortTitle: 'Education & Tutoring',
        summary:
          'One-on-one tutoring dramatically boosts student learning—AGI could bring patient, adaptive guidance to learners regardless of zip code.',
        explanation:
          'Every student learns at a different pace and connects with different analogies. A general tutor does not just recite textbook paragraphs; it notices when a learner feels discouraged, switches examples to match their interests, and celebrates real mastery.',
        analogyTitle: 'From Lecture Hall to Personal Mentor',
        analogy:
          'A single recorded video treats every viewer identically. A thoughtful mentor adapts pace, tone, and examples in real time to fit the student sitting across from them.',
        todayExample: 'Static quiz apps mark answers right or wrong without diagnosing the underlying misconception.',
        agiExample: 'Adaptive mentors spot why a concept feels confusing and guide students step by step.',
        interactivePrompt: 'See how a tutor responds when a student misses a fractions problem twice:',
        interactiveChoices: [
          {
            label: 'Repeat Same Definition',
            outcomeTitle: 'Growing Frustration',
            outcomeDetail:
              'Showing the exact same textbook rule a third time leaves the student feeling stuck.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Switch to Personal Analogy',
            outcomeTitle: 'Concept Clicks Naturally',
            outcomeDetail:
              'Connecting fractions to basketball free throws turns an abstract symbol into an intuitive visual.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'soc-3',
        number: '03',
        title: 'Reshaping Careers & Human Roles',
        shortTitle: 'Future of Work',
        summary:
          'Just as past technologies shifted manual labor, AGI will transform knowledge work—putting a premium on judgment, care, and human connection.',
        explanation:
          'As routine drafting, scheduling, and analysis become automated, human roles shift toward defining worthwhile goals, exercising ethical judgment, building trust, and caring for others. Preparing early means investing in lifelong learning and adaptable career transitions.',
        analogyTitle: 'From Calculating Sums to Asking Better Questions',
        analogy:
          'Spreadsheets did not eliminate accounting or finance—they eliminated hours of hand-added columns and shifted focus toward strategy, auditing, and advising.',
        todayExample: 'AI drafts initial summaries or code snippets that humans review and edit.',
        agiExample: 'Humans act as directors, stewards, caregivers, and decision-makers guiding capable digital teams.',
        interactivePrompt: 'Compare two ways organizations can integrate advanced AI into daily work:',
        interactiveChoices: [
          {
            label: 'Automate Without Upskilling',
            outcomeTitle: 'Skill Gaps & Fragility',
            outcomeDetail:
              'Workers lose hands-on familiarity while nobody is trained to audit or steer the new tools effectively.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Human-Centered Reskilling',
            outcomeTitle: 'Higher Judgment & Craft',
            outcomeDetail:
              'Teams offload repetitive busywork and gain dedicated training in oversight, creativity, and client care.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'soc-4',
        number: '04',
        title: 'Equitable Access & the Digital Divide',
        shortTitle: 'Access & Equity',
        summary:
          'If general intelligence transforms productivity and learning, ensuring broad, affordable access prevents widening global inequality.',
        explanation:
          'Transformative tools can either lift everyone or widen gaps depending on who gets access. Open educational resources, multilingual support, and public-interest infrastructure help ensure rural clinics, community schools, and small businesses benefit alongside large institutions.',
        analogyTitle: 'Public Libraries & Clean Water Grids',
        analogy:
          'Public libraries ensured books were not reserved solely for wealthy estates, unlocking generations of literacy and upward mobility.',
        todayExample: 'Many advanced AI tools perform best in English and require costly subscriptions.',
        agiExample: 'Localized, affordable, multilingual tools empower clinics, farms, and classrooms worldwide.',
        interactivePrompt: 'Compare narrow premium access vs. broad civic infrastructure:',
        interactiveChoices: [
          {
            label: 'High-Cost Gatekeeping',
            outcomeTitle: 'Widening Opportunity Gap',
            outcomeDetail:
              'Only major corporations afford cutting-edge capabilities, leaving local schools and small clinics behind.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Public-Interest Access',
            outcomeTitle: 'Broad Societal Lift',
            outcomeDetail:
              'Subsidized educational access and multilingual support bring personalized tutoring and health triage to underserved regions.',
            isAlignedOrGeneral: true,
          },
        ],
      },
      {
        id: 'soc-5',
        number: '05',
        title: 'Why Public Literacy Matters Today',
        shortTitle: 'Civic Readiness',
        summary:
          'You do not need to be a computer scientist to shape how AGI enters your school, workplace, or community.',
        explanation:
          'History shows that citizens, teachers, doctors, and lawmakers make far better decisions when they understand the basics of a new technology before it becomes ubiquitous. Learning how AGI differs from today’s AI empowers everyone to ask sharper questions and demand clear accountability.',
        analogyTitle: 'Driver Education Before Mass Highways',
        analogy:
          'You do not need to design an internal combustion engine to understand speed limits, seatbelts, and safe road rules.',
        todayExample: 'Confusion between flashy marketing demos and genuine general reasoning.',
        agiExample: 'Informed citizens evaluate real capabilities, insist on transparency, and guide ethical adoption.',
        interactivePrompt: 'Test how basic AGI literacy helps in a local school board discussion:',
        interactiveChoices: [
          {
            label: 'Hype-Driven Decision',
            outcomeTitle: 'Misplaced Expectations',
            outcomeDetail:
              'Assuming a narrow chatbot has human common sense leads to adopting unverified grading tools without teacher oversight.',
            isAlignedOrGeneral: false,
          },
          {
            label: 'Informed Civic Questioning',
            outcomeTitle: 'Balanced, Safe Policy',
            outcomeDetail:
              'Members distinguish narrow tools from general reasoning, require human review for grading, and protect student privacy.',
            isAlignedOrGeneral: true,
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'wq1',
        topic: 'Science & Medicine',
        question: 'How could AGI accelerate breakthroughs in science and medicine?',
        options: [
          {
            letter: 'A',
            text: 'By synthesizing knowledge across separate fields like biology, chemistry, and physics to spot new connections',
            isCorrect: true,
            feedback:
              'Correct! Connecting insights across disciplines helps researchers test promising therapies and materials much faster.',
          },
          {
            letter: 'B',
            text: 'By replacing all laboratory experiments with guesses',
            isCorrect: false,
            feedback:
              'Not quite. Physical experiments and clinical trials remain essential—AGI helps design and prioritize better hypotheses.',
          },
          {
            letter: 'C',
            text: 'By restricting research papers to one language',
            isCorrect: false,
            feedback:
              'Not quite. Cross-lingual synthesis broadens collaboration across global science.',
          },
        ],
      },
      {
        id: 'wq2',
        topic: 'Education & Tutoring',
        question: 'What makes an AGI-level tutor different from a basic multiple-choice quiz app?',
        options: [
          {
            letter: 'A',
            text: 'It only displays larger fonts',
            isCorrect: false,
            feedback:
              'Not quite. The key difference is adaptive, empathetic teaching.',
          },
          {
            letter: 'B',
            text: 'It recognizes confusion, adjusts pacing, and invents personalized analogies tailored to the student',
            isCorrect: true,
            feedback:
              'Spot on! Adaptive mentoring meets each learner where they are.',
          },
          {
            letter: 'C',
            text: 'It gives every student the exact same video regardless of questions',
            isCorrect: false,
            feedback:
              'Not quite. One-size-fits-all video is the limitation adaptive tutoring overcomes.',
          },
        ],
      },
      {
        id: 'wq3',
        topic: 'Future of Work',
        question: 'As routine analytical tasks become automated, which human strengths become more valuable?',
        options: [
          {
            letter: 'A',
            text: 'Ethical judgment, setting meaningful goals, oversight, and genuine human care',
            isCorrect: true,
            feedback:
              'Yes! Technology handles repetitive tasks while humans steer direction, accountability, and relationships.',
          },
          {
            letter: 'B',
            text: 'Adding long columns of numbers strictly by hand',
            isCorrect: false,
            feedback:
              'Not quite. Routine arithmetic was already transformed by spreadsheets.',
          },
          {
            letter: 'C',
            text: 'Ignoring how automated tools affect customers',
            isCorrect: false,
            feedback:
              'Not quite. Human oversight and customer empathy grow even more critical.',
          },
        ],
      },
      {
        id: 'wq4',
        topic: 'Access & Equity',
        question: 'Why does equitable, multilingual access matter as general AI matures?',
        options: [
          {
            letter: 'A',
            text: 'So schools, clinics, and communities everywhere can share benefits rather than widening inequality',
            isCorrect: true,
            feedback:
              'Exactly! Broad public access turns general intelligence into a shared civic lift.',
          },
          {
            letter: 'B',
            text: 'Because AI software cannot run outside major cities',
            isCorrect: false,
            feedback:
              'Not quite. Software can reach anywhere when supported by inclusive infrastructure and pricing.',
          },
          {
            letter: 'C',
            text: 'To ensure only large corporations can use educational tools',
            isCorrect: false,
            feedback:
              'Not quite. Equitable access aims to include local schools, small businesses, and underserved communities.',
          },
        ],
      },
      {
        id: 'wq5',
        topic: 'Civic Readiness',
        question: 'Why is non-technical AGI literacy important for everyday citizens today?',
        options: [
          {
            letter: 'A',
            text: 'Because every citizen must build neural networks from scratch at home',
            isCorrect: false,
            feedback:
              'Not quite. Just like driver education, you only need clear conceptual understanding—not engine engineering.',
          },
          {
            letter: 'B',
            text: 'Because understanding real limits vs. hype helps communities set smart workplace, school, and safety policies',
            isCorrect: true,
            feedback:
              'Correct! Informed citizens ask sharper questions and guide responsible adoption.',
          },
          {
            letter: 'C',
            text: 'Because Narrow AI and AGI are already completely identical',
            isCorrect: false,
            feedback:
              'Not quite. Distinguishing today’s narrow tools from future general systems is one of the most practical skills to learn.',
          },
        ],
      },
    ],
  },
];

export function getCourseById(id: CourseId): CourseOfStudy {
  return COURSES_OF_STUDY.find((course) => course.id === id) ?? COURSES_OF_STUDY[0];
}
