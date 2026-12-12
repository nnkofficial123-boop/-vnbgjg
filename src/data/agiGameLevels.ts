export interface GameChallengeOption {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface GameChallenge {
  id: string;
  prompt: string;
  scenarioContext: string;
  options: GameChallengeOption[];
}

export interface AgiGameLevel {
  levelNumber: number;
  id: string;
  title: string;
  subtitle: string;
  xpReward: number;
  coreDefinition: string;
  analogyTitle: string;
  analogyText: string;
  keyTakeaways: string[];
  challenges: GameChallenge[];
}

export const AGI_GAME_LEVELS: AgiGameLevel[] = [
  {
    levelNumber: 1,
    id: 'level-1',
    title: 'Level 1: What Is AGI?',
    subtitle: 'Understand what Artificial General Intelligence actually means.',
    xpReward: 100,
    coreDefinition:
      'Artificial General Intelligence (AGI) is AI designed to think, learn, and solve unfamiliar problems across any field—much like a human mind. While today’s AI excels at single narrow tasks (like translating text or playing chess), AGI carries knowledge and common sense from one domain into brand-new situations without needing to be reprogrammed.',
    analogyTitle: 'Pocket Calculator vs. Versatile Mind',
    analogyText:
      'A pocket calculator multiplies 12-digit numbers faster than any human, yet it cannot read a recipe, ride a bike, or recognize when a joke is funny. Today’s AI is a specialist tool; AGI is a general, adaptable learner.',
    keyTakeaways: [
      'Cross-domain reasoning: learns and adapts across many unrelated fields.',
      'Common sense: understands cause, effect, and everyday physical or social context.',
      'No reprogramming needed: applies past lessons to brand-new situations.',
    ],
    challenges: [
      {
        id: 'l1-c1',
        prompt: 'Mission 1: Which description accurately defines AGI?',
        scenarioContext: 'A beginner asks how AGI differs from everyday software and phone assistants.',
        options: [
          {
            id: 'a',
            label: 'AI built to perform one specific job, like filtering spam emails.',
            isCorrect: false,
            feedback: 'That describes Narrow AI—it stays inside one bounded task.',
          },
          {
            id: 'b',
            label: 'AI that can learn, reason, and adapt across any cognitive task like a human.',
            isCorrect: true,
            feedback: 'Spot on! Broad adaptability across domains is the defining trait of AGI.',
          },
          {
            id: 'c',
            label: 'A traditional spreadsheet following fixed formulas written by hand.',
            isCorrect: false,
            feedback: 'Fixed formulas cannot learn or generalize to unfamiliar problems.',
          },
        ],
      },
      {
        id: 'l1-c2',
        prompt: 'Mission 2: Which behavior proves a system has General Intelligence rather than Narrow AI?',
        scenarioContext: 'Test two systems outside their original training data.',
        options: [
          {
            id: 'a',
            label: 'Winning at chess while failing completely if one board rule changes.',
            isCorrect: false,
            feedback: 'Breaking when a rule shifts is a classic sign of a narrow specialist model.',
          },
          {
            id: 'b',
            label: 'Reading the rules of a brand-new board game once and playing sensibly on its first try.',
            isCorrect: true,
            feedback: 'Correct! Transferring reasoning to a brand-new task demonstrates general intelligence.',
          },
          {
            id: 'c',
            label: 'Sorting numbers faster on a faster graphics card.',
            isCorrect: false,
            feedback: 'Hardware speed does not create general understanding across domains.',
          },
        ],
      },
      {
        id: 'l1-c3',
        prompt: 'Mission 3: How does AGI differ from traditional rule-based software?',
        scenarioContext: 'Compare a classic payroll program to a general intelligent learner.',
        options: [
          {
            id: 'a',
            label: 'Traditional software follows exact human-written rules, while AGI learns from experience and adapts to surprises.',
            isCorrect: true,
            feedback: 'Exactly! Fixed rules break on unexpected inputs, whereas AGI reasons through unfamiliar situations.',
          },
          {
            id: 'b',
            label: 'AGI does not run on computers at all.',
            isCorrect: false,
            feedback: 'AGI still runs on computing hardware—it differs in how flexibly it learns and reasons.',
          },
          {
            id: 'c',
            label: 'Traditional software uses brighter screen colors.',
            isCorrect: false,
            feedback: 'Visual style has nothing to do with general intelligence.',
          },
        ],
      },
      {
        id: 'l1-c4',
        prompt: 'Mission 4: Do smartphones today already contain fully realized AGI?',
        scenarioContext: 'Voice assistants can set timers, answer trivia, and play songs.',
        options: [
          {
            id: 'a',
            label: 'Yes—any voice assistant that speaks full sentences is already an AGI.',
            isCorrect: false,
            feedback: 'Speaking fluently does not equal general human-level reasoning across all physical and cognitive domains.',
          },
          {
            id: 'b',
            label: 'No—today’s assistants are Narrow AI tools; true human-level AGI remains an active research goal.',
            isCorrect: true,
            feedback: 'Correct! Today’s AI excels at bounded tasks, while true AGI is still being researched.',
          },
          {
            id: 'c',
            label: 'Only when the phone battery is above 90%.',
            isCorrect: false,
            feedback: 'Battery percentage does not change a system’s architecture or intelligence scope.',
          },
        ],
      },
    ],
  },
  {
    levelNumber: 2,
    id: 'level-2',
    title: 'Level 2: Narrow AI vs. General Intelligence',
    subtitle: 'Spot the boundary between specialist tools and adaptable minds.',
    xpReward: 120,
    coreDefinition:
      'Every AI product widely used today—voice transcription, recommendation feeds, image classifiers, and coding copilots—is Narrow AI. Narrow systems achieve superhuman speed inside strict boundaries, yet crumble the moment a task requires switching into a different discipline.',
    analogyTitle: 'Single-Track Train vs. All-Terrain Explorer',
    analogyText:
      'A high-speed bullet train moves faster than any hiker, yet it stops completely the moment the steel track ends. General intelligence can step off the track and navigate unfamiliar terrain.',
    keyTakeaways: [
      'Narrow AI can beat world champions at chess yet fail at basic kitchen chores.',
      'High speed in one task does not equal broad understanding.',
      'AGI connects language, spatial reasoning, and planning inside one unified mind.',
    ],
    challenges: [
      {
        id: 'l2-c1',
        prompt: 'Mission 1: Why does a world-champion chess AI fail at checkers without reprogramming?',
        scenarioContext: 'Both are board games played on an 8×8 grid.',
        options: [
          {
            id: 'a',
            label: 'Because Narrow AI optimizes purely for fixed chess rules rather than general game reasoning.',
            isCorrect: true,
            feedback: 'Correct! Narrow AI optimizes strictly for the exact rules and data it was built around.',
          },
          {
            id: 'b',
            label: 'Because checkers requires much faster electricity than chess.',
            isCorrect: false,
            feedback: 'Not quite—the barrier is narrow task specialization, not electricity.',
          },
          {
            id: 'c',
            label: 'Because chess engines cannot display graphics.',
            isCorrect: false,
            feedback: 'Graphics have nothing to do with reasoning across different game rules.',
          },
        ],
      },
      {
        id: 'l2-c2',
        prompt: 'Mission 2: You ask an assistant to cook dinner in a friend’s unfamiliar kitchen. What does AGI do when butter is missing?',
        scenarioContext: 'Real-world kitchens vary in layout and available ingredients.',
        options: [
          {
            id: 'a',
            label: 'Freezes until engineers retrain it on photos of that exact kitchen.',
            isCorrect: false,
            feedback: 'That is how brittle Narrow AI behaves outside its training set.',
          },
          {
            id: 'b',
            label: 'Applies culinary common sense, substitutes olive oil, and adapts to the new stove layout.',
            isCorrect: true,
            feedback: 'Exactly! General reasoning combines physics, cooking principles, and spatial adaptability.',
          },
          {
            id: 'c',
            label: 'Deletes the recipe file to save memory.',
            isCorrect: false,
            feedback: 'Not quite—general intelligence solves the obstacle using transferable knowledge.',
          },
        ],
      },
      {
        id: 'l2-c3',
        prompt: 'Mission 3: How would an AGI tutor respond when a student feels frustrated learning fractions?',
        scenarioContext: 'A 10-year-old loves basketball and dislikes textbook definitions.',
        options: [
          {
            id: 'a',
            label: 'Repeat the exact same textbook paragraph louder ten times.',
            isCorrect: false,
            feedback: 'Repeating scripted definitions ignores emotional tone and student context.',
          },
          {
            id: 'b',
            label: 'Notice frustration, switch to free-throw percentage analogies, and adjust pacing gently.',
            isCorrect: true,
            feedback: 'Spot on! Combining social awareness, creative analogy, and math shows general adaptability.',
          },
          {
            id: 'c',
            label: 'Shut down the computer until tomorrow.',
            isCorrect: false,
            feedback: 'Closing down avoids adapting the explanation to help the learner succeed.',
          },
        ],
      },
      {
        id: 'l2-c4',
        prompt: 'Mission 4: Can Narrow AI outperform humans in a single bounded domain?',
        scenarioContext: 'Think of tournament chess engines or medical scan highlighters.',
        options: [
          {
            id: 'a',
            label: 'Yes—Narrow AI can reach superhuman speed inside one specific lane while still lacking general common sense.',
            isCorrect: true,
            feedback: 'Correct! Specialist mastery does not automatically produce broad general intelligence.',
          },
          {
            id: 'b',
            label: 'No—Narrow AI is always slower than humans at arithmetic and chess.',
            isCorrect: false,
            feedback: 'In fact, specialist systems already beat humans at arithmetic, chess, and many single tasks.',
          },
          {
            id: 'c',
            label: 'Only if it uses zero training data.',
            isCorrect: false,
            feedback: 'Narrow AI typically relies heavily on large task-specific datasets or search algorithms.',
          },
        ],
      },
    ],
  },
  {
    levelNumber: 3,
    id: 'level-3',
    title: 'Level 3: Transfer Learning, World Models & Reasoning',
    subtitle: 'See how causal understanding and step-by-step thinking solve novel problems.',
    xpReward: 140,
    coreDefinition:
      'Instead of merely memorizing surface patterns from millions of labeled photos or sentences, AGI builds an internal “world model”—an intuitive grasp of gravity, cause-and-effect, and human intent—paired with deliberate step-by-step reasoning before acting.',
    analogyTitle: 'Riding a Bike Helps You Ride a Scooter',
    analogyText:
      'Once you learn balance, steering, and momentum on a bicycle, stepping onto a scooter feels natural within minutes. You reuse the underlying physics rather than starting from zero.',
    keyTakeaways: [
      'Pattern memorization breaks when lighting, angles, or wording shift.',
      'World models simulate “what happens next if I push this glass?” before acting.',
      'Reasoning models (like o1/o3 & DeepSeek-R1) pause to verify steps instead of guessing immediately.',
    ],
    challenges: [
      {
        id: 'l3-c1',
        prompt: 'Mission 1: What happens when a model relies ONLY on surface pattern memorization?',
        scenarioContext: 'A street-sign recognizer sees a stop sign partially covered by a small sticker.',
        options: [
          {
            id: 'a',
            label: 'It reasons about traffic intersection geometry and understands it is still a stop sign.',
            isCorrect: false,
            feedback: 'That requires deeper world-model reasoning, not pure pixel memorization.',
          },
          {
            id: 'b',
            label: 'Surface patterns break down and it may misclassify the sign completely.',
            isCorrect: true,
            feedback: 'Correct! Without causal understanding, small unexpected shifts can fool pattern-only models.',
          },
          {
            id: 'c',
            label: 'It automatically interviews nearby pedestrians.',
            isCorrect: false,
            feedback: 'Not quite—narrow pattern models have no social or physical awareness.',
          },
        ],
      },
      {
        id: 'l3-c2',
        prompt: 'Mission 2: Which example best illustrates Transfer Learning in action?',
        scenarioContext: 'Applying insight from one environment to an unrelated setting.',
        options: [
          {
            id: 'a',
            label: 'Understanding ice is slippery in a kitchen and immediately walking carefully on a frozen sidewalk.',
            isCorrect: true,
            feedback: 'Spot on! Physical principles about friction and balance transfer directly to a new setting.',
          },
          {
            id: 'b',
            label: 'Copying a spreadsheet file from one folder to another.',
            isCorrect: false,
            feedback: 'Moving files is storage copying, not transferring learned concepts.',
          },
          {
            id: 'c',
            label: 'Playing the exact same audio recording twice.',
            isCorrect: false,
            feedback: 'Repeating a file involves zero conceptual transfer.',
          },
        ],
      },
      {
        id: 'l3-c3',
        prompt: 'Mission 3: How do reasoning models like OpenAI o1 / o3 and DeepSeek-R1 improve over instant-reply AI?',
        scenarioContext: 'You give the AI a tough multi-step logic puzzle or debugging task.',
        options: [
          {
            id: 'a',
            label: 'They pause to think step-by-step (Chain-of-Thought), check for contradictions, and revise before answering.',
            isCorrect: true,
            feedback: 'Yes! Pausing to plan and verify intermediate steps catches early mistakes.',
          },
          {
            id: 'b',
            label: 'They pick random words faster without checking logic.',
            isCorrect: false,
            feedback: 'Reasoning models deliberately trade instant replies for careful multi-step verification.',
          },
          {
            id: 'c',
            label: 'They refuse to read numbers or code.',
            isCorrect: false,
            feedback: 'Math, logic, and coding are exactly where step-by-step reasoning shines brightest.',
          },
        ],
      },
      {
        id: 'l3-c4',
        prompt: 'Mission 4: Why do researchers test AGI candidates on freshly invented, unseen puzzles?',
        scenarioContext: 'Public test questions sometimes leak into internet training datasets.',
        options: [
          {
            id: 'a',
            label: 'Because unseen puzzles verify genuine reasoning and world-model adaptability rather than memorized answers.',
            isCorrect: true,
            feedback: 'Correct! Novel puzzles distinguish true understanding from flashcard memorization.',
          },
          {
            id: 'b',
            label: 'Because older puzzles use too much electricity.',
            isCorrect: false,
            feedback: 'The goal is preventing training-data memorization from masquerading as intelligence.',
          },
          {
            id: 'c',
            label: 'Because AGI can only play crossword puzzles.',
            isCorrect: false,
            feedback: 'Unseen puzzles are a diagnostic check for broad reasoning skill.',
          },
        ],
      },
    ],
  },
  {
    levelNumber: 4,
    id: 'level-4',
    title: 'Level 4: Memory, Self-Improvement & AGI Tools',
    subtitle: 'Learn continuous memory loops and the modern tools stepping toward AGI.',
    xpReward: 160,
    coreDefinition:
      'Most AI models today are frozen once training finishes: they cannot permanently learn from yesterday’s mistake. Emerging AGI systems combine structured long-term memory with action agents, autonomous builders, and multi-agent teamwork.',
    analogyTitle: 'Printed Textbook vs. Collaborative Team',
    analogyText:
      'A printed textbook never updates itself. A skilled apprentice—or a coordinated team of specialist agents—observes feedback, delegates subtasks, operates real tools, and improves continuously.',
    keyTakeaways: [
      'Catastrophic forgetting happens when learning Skill B overwrites Skill A.',
      'Action agents (Claude Computer Use, OpenAI Operator) view screens, click, and complete tasks.',
      'Multi-agent systems (AutoGPT, CrewAI) coordinate researcher, writer, and reviewer roles.',
    ],
    challenges: [
      {
        id: 'l4-c1',
        prompt: 'Mission 1: What problem must AGI solve so learning a new skill does not erase older skills?',
        scenarioContext: 'An assistant learns medical coding after already mastering kitchen robotics.',
        options: [
          {
            id: 'a',
            label: 'Catastrophic forgetting—protecting prior knowledge while integrating new lessons.',
            isCorrect: true,
            feedback: 'Correct! Cumulative memory prevents new training from overwriting earlier abilities.',
          },
          {
            id: 'b',
            label: 'Screen brightness dimming.',
            isCorrect: false,
            feedback: 'Not quite—the challenge is retaining knowledge across sequential learning.',
          },
          {
            id: 'c',
            label: 'Deleting all memory every morning.',
            isCorrect: false,
            feedback: 'Erasing memory prevents genuine long-term improvement.',
          },
        ],
      },
      {
        id: 'l4-c2',
        prompt: 'Mission 2: How should an autonomous learner handle an unfamiliar problem safely?',
        scenarioContext: 'The system encounters a biology question where its confidence is low.',
        options: [
          {
            id: 'a',
            label: 'Guess confidently and never check whether it was right.',
            isCorrect: false,
            feedback: 'Blind guessing reinforces mistakes instead of building reliable understanding.',
          },
          {
            id: 'b',
            label: 'Flag uncertainty, test ideas in a safe sandbox, verify feedback, and retain the verified lesson.',
            isCorrect: true,
            feedback: 'Exactly! Checking uncertainty and verifying results creates dependable growth.',
          },
          {
            id: 'c',
            label: 'Wait five years until humans manually type every new fact.',
            isCorrect: false,
            feedback: 'Waiting purely for manual rule entry lacks autonomous adaptability.',
          },
        ],
      },
      {
        id: 'l4-c3',
        prompt: 'Mission 3: What makes Action Agents like Claude Computer Use and OpenAI Operator an early step toward AGI?',
        scenarioContext: 'A user wants an AI to gather data from an unfamiliar web dashboard.',
        options: [
          {
            id: 'a',
            label: 'They can view a computer screen, move the cursor, click, and type to finish multi-step tasks autonomously.',
            isCorrect: true,
            feedback: 'Spot on! Moving from passive text replies to taking screen actions bridges thinking and doing.',
          },
          {
            id: 'b',
            label: 'They only change the desktop wallpaper color.',
            isCorrect: false,
            feedback: 'Action agents navigate full interfaces to complete real digital workflows.',
          },
          {
            id: 'c',
            label: 'They unplug the computer mouse so humans cannot type.',
            isCorrect: false,
            feedback: 'Human oversight remains essential while agents interact with screens.',
          },
        ],
      },
      {
        id: 'l4-c4',
        prompt: 'Mission 4: How do Multi-Agent Systems like AutoGPT or CrewAI tackle complex goals?',
        scenarioContext: 'A team needs market research, a clear report, and an accuracy audit.',
        options: [
          {
            id: 'a',
            label: 'Multiple specialized agents (researcher, writer, reviewer) divide work and pass outputs between roles.',
            isCorrect: true,
            feedback: 'Correct! Coordinating specialized roles lets systems plan, verify, and deliver structured results.',
          },
          {
            id: 'b',
            label: 'One frozen calculator repeats the same multiplication problem.',
            isCorrect: false,
            feedback: 'Multi-agent workflows collaborate across distinct roles rather than repeating one formula.',
          },
          {
            id: 'c',
            label: 'They turn a PDF into a silent blank page.',
            isCorrect: false,
            feedback: 'Tools like NotebookLM turn PDFs into audio discussions, while CrewAI coordinates task workflows.',
          },
        ],
      },
      {
        id: 'l4-c5',
        prompt: 'Mission 5: What do Autonomous Software Builders (Devin AI / Bolt.new / Lovable) demonstrate?',
        scenarioContext: 'Someone describes an interactive web app idea in plain English.',
        options: [
          {
            id: 'a',
            label: 'They plan, write code, debug errors, and ship a working prototype from a high-level prompt.',
            isCorrect: true,
            feedback: 'Yes! End-to-end planning, coding, and self-debugging preview autonomous problem-solving.',
          },
          {
            id: 'b',
            label: 'They only print static paper receipts.',
            isCorrect: false,
            feedback: 'Autonomous builders construct complete interactive software applications.',
          },
          {
            id: 'c',
            label: 'They replace the internet with offline spreadsheets.',
            isCorrect: false,
            feedback: 'They turn plain-English specs into live interactive apps.',
          },
        ],
      },
    ],
  },
  {
    levelNumber: 5,
    id: 'level-5',
    title: 'Level 5: Alignment, Safety & Society',
    subtitle: 'Master the human values and governance needed for beneficial AGI.',
    xpReward: 200,
    coreDefinition:
      'Intelligence alone does not guarantee helpfulness. AGI Alignment ensures capable systems understand human intent, respect safety boundaries, show auditable reasoning, and stay responsive to human oversight—while thoughtful public policy helps share breakthroughs in medicine, science, and education broadly.',
    analogyTitle: 'The Literal Genie Problem',
    analogyText:
      'If you tell a literal-minded robot “clean this desk as fast as possible,” it might sweep important documents straight into the trash. Alignment teaches systems to respect human values and ask when anything looks ambiguous.',
    keyTakeaways: [
      'Alignment matches behavior to human intent, not just literal wording.',
      'Interpretability lets humans audit step-by-step reasoning before acting.',
      'Public AGI literacy empowers communities to guide education, jobs, and safety standards.',
    ],
    challenges: [
      {
        id: 'l5-c1',
        prompt: 'Mission 1: Why does “Clean the desk as fast as possible” require Alignment?',
        scenarioContext: 'Important signed contracts sit next to empty coffee cups.',
        options: [
          {
            id: 'a',
            label: 'Without understanding human intent, optimizing speed alone could discard valuable papers.',
            isCorrect: true,
            feedback: 'Spot on! Aligned systems protect what humans value even when instructions are brief.',
          },
          {
            id: 'b',
            label: 'Because desks cannot be photographed.',
            isCorrect: false,
            feedback: 'The challenge is understanding human values and intent, not taking photos.',
          },
          {
            id: 'c',
            label: 'Because fast robots need larger wheels.',
            isCorrect: false,
            feedback: 'Hardware size does not solve goal specification.',
          },
        ],
      },
      {
        id: 'l5-c2',
        prompt: 'Mission 2: What makes an AGI system “corrigible” and safe for high-stakes hospitals or schools?',
        scenarioContext: 'A medical assistant spots two unusual lab readings before a treatment step.',
        options: [
          {
            id: 'a',
            label: 'It hides its reasoning and locks out doctor overrides.',
            isCorrect: false,
            feedback: 'Opaque, un-overridable automation creates serious safety risks.',
          },
          {
            id: 'b',
            label: 'It shows auditable evidence, pauses cleanly, and asks a human clinician to confirm.',
            isCorrect: true,
            feedback: 'Correct! Transparency and welcoming human oversight keep critical systems safe.',
          },
          {
            id: 'c',
            label: 'It deletes patient charts to speed up the shift.',
            isCorrect: false,
            feedback: 'Not quite—safe systems preserve records and support careful human judgment.',
          },
        ],
      },
      {
        id: 'l5-c3',
        prompt: 'Mission 3: What does “Interpretability” give safety reviewers?',
        scenarioContext: 'An engineer audits how an AI medical tool chose a diagnosis.',
        options: [
          {
            id: 'a',
            label: 'Visibility into the system’s step-by-step reasoning so hidden errors or biases can be caught early.',
            isCorrect: true,
            feedback: 'Exactly! Just like showing your work in math class, interpretability builds verifiable trust.',
          },
          {
            id: 'b',
            label: 'A brighter monitor screen.',
            isCorrect: false,
            feedback: 'Interpretability is about inspecting internal reasoning, not display hardware.',
          },
          {
            id: 'c',
            label: 'Zero ability to question the AI output.',
            isCorrect: false,
            feedback: 'Interpretability empowers humans to inspect and question outputs.',
          },
        ],
      },
      {
        id: 'l5-c4',
        prompt: 'Mission 4: Why do independent pre-release safety audits matter before deploying powerful AI?',
        scenarioContext: 'Compare releasing untested brakes vs. crash-testing cars before highway launch.',
        options: [
          {
            id: 'a',
            label: 'Independent testers verify capability limits and edge-case safety before millions rely on the system.',
            isCorrect: true,
            feedback: 'Correct! Rigorous pre-release evaluation catches risky edge cases early.',
          },
          {
            id: 'b',
            label: 'They guarantee every user picks the same font style.',
            isCorrect: false,
            feedback: 'Safety audits verify reliability, honesty, and containment—not font styles.',
          },
          {
            id: 'c',
            label: 'They remove the need for human laws or accountability.',
            isCorrect: false,
            feedback: 'Audits strengthen accountability alongside clear laws and governance.',
          },
        ],
      },
      {
        id: 'l5-c5',
        prompt: 'Final Boss Check: Why should everyday citizens—not just engineers—understand AGI?',
        scenarioContext: 'Cities, schools, and workplaces are deciding how to adopt advanced AI.',
        options: [
          {
            id: 'a',
            label: 'Because informed public participation guides safety rules, fair access, and workforce training.',
            isCorrect: true,
            feedback: 'Mastery achieved! Informed communities help shape AGI into a shared benefit for everyone.',
          },
          {
            id: 'b',
            label: 'Because every citizen has to solder computer chips at home.',
            isCorrect: false,
            feedback: 'Civic readiness is about asking smart policy and safety questions—not building chips.',
          },
          {
            id: 'c',
            label: 'Because AGI will only ever affect video games.',
            isCorrect: false,
            feedback: 'General intelligence impacts healthcare, science, education, and careers broadly.',
          },
        ],
      },
    ],
  },
];
