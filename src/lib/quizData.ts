/**
 * quizData.ts
 * -----------
 * Quiz content registry for K-Bac.ma.
 * Kept separate from the page file so Next.js page exports stay clean.
 */

/* ─── Types ──────────────────────────────────────────────────── */
export interface QuizQuestion {
  id:           string
  question:     string
  options:      string[]
  correctIndex: number
  explanation:  string
}

export interface Quiz {
  id:           string
  title:        string
  subject:      string
  subjectColor: string
  questions:    QuizQuestion[]
}

/* ─── Quiz registry ──────────────────────────────────────────── */
export const QUIZZES: Record<string, Quiz> = {
  'math-ch1': {
    id:           'math-ch1',
    title:        'Limites et continuité',
    subject:      'Mathématiques',
    subjectColor: '#2D6A4F',
    questions: [
      {
        id: 'q1',
        question: 'Quelle est la limite de f(x) = (x² - 1) / (x - 1) quand x → 1 ?',
        options: ['0', '1', '2', "La limite n'existe pas"],
        correctIndex: 2,
        explanation:
          'On factorise : (x²-1)/(x-1) = (x-1)(x+1)/(x-1) = x+1. Donc lim(x→1) = 1+1 = 2.',
      },
      {
        id: 'q2',
        question: 'Une fonction f est continue en a si et seulement si :',
        options: [
          'f(a) existe',
          'lim(x→a) f(x) existe',
          'lim(x→a) f(x) = f(a)',
          'f est dérivable en a',
        ],
        correctIndex: 2,
        explanation:
          'La continuité en a requiert trois conditions : f(a) définie, la limite existe, et la limite vaut f(a).',
      },
      {
        id: 'q3',
        question: 'lim(x→+∞) (3x² + 2x) / (x² - 5) = ?',
        options: ['0', '2', '3', '+∞'],
        correctIndex: 2,
        explanation:
          'On divise numérateur et dénominateur par x² : (3 + 2/x) / (1 - 5/x²) → 3/1 = 3.',
      },
      {
        id: 'q4',
        question: 'Quelle forme indéterminée peut apparaître dans le calcul de limites ?',
        options: ['0/1', '∞ + 1', '0/0', '1/∞'],
        correctIndex: 2,
        explanation:
          '0/0 est une forme indéterminée. Les autres (0/1, 1/∞, ∞+1) ont des valeurs déterminées.',
      },
      {
        id: 'q5',
        question: 'Si f est continue sur [a,b] et f(a)·f(b) < 0, alors :',
        options: [
          'f est dérivable sur ]a,b[',
          'Il existe c ∈ ]a,b[ tel que f(c) = 0',
          'f est monotone sur [a,b]',
          'f(a) = -f(b)',
        ],
        correctIndex: 1,
        explanation:
          "C'est le théorème des valeurs intermédiaires (TVI) : f change de signe donc elle s'annule.",
      },
    ],
  },
  'math-ch2': {
    id:           'math-ch2',
    title:        'Dérivation et applications',
    subject:      'Mathématiques',
    subjectColor: '#2D6A4F',
    questions: [
      {
        id: 'q1',
        question: 'La dérivée de f(x) = x³ est :',
        options: ['x²', '3x', '3x²', '3x³'],
        correctIndex: 2,
        explanation: 'La règle de puissance : d/dx(xⁿ) = nxⁿ⁻¹. Donc (x³)\' = 3x².',
      },
      {
        id: 'q2',
        question: 'Si f\'(a) > 0 alors f est :',
        options: [
          'Décroissante au voisinage de a',
          'Croissante au voisinage de a',
          'Constante en a',
          'Concave en a',
        ],
        correctIndex: 1,
        explanation: 'Un signe positif de la dérivée indique que la fonction est localement croissante.',
      },
      {
        id: 'q3',
        question: 'La dérivée de sin(x) est :',
        options: ['-sin(x)', 'cos(x)', '-cos(x)', 'tan(x)'],
        correctIndex: 1,
        explanation: "C'est une formule fondamentale : (sin x)' = cos x.",
      },
    ],
  },
  'math-ch3': {
    id:           'math-ch3',
    title:        'Intégration',
    subject:      'Mathématiques',
    subjectColor: '#2D6A4F',
    questions: [
      {
        id: 'q1',
        question: '∫ x² dx = ?',
        options: ['2x + C', 'x³ + C', 'x³/3 + C', '3x³ + C'],
        correctIndex: 2,
        explanation: 'Règle de puissance : ∫ xⁿ dx = xⁿ⁺¹/(n+1) + C. Donc ∫ x² dx = x³/3 + C.',
      },
      {
        id: 'q2',
        question: "L'intégrale définie ∫[0,1] x dx est égale à :",
        options: ['0', '1/2', '1', '2'],
        correctIndex: 1,
        explanation: '∫[0,1] x dx = [x²/2]₀¹ = 1/2 - 0 = 1/2.',
      },
      {
        id: 'q3',
        question: 'Géométriquement, ∫[a,b] f(x) dx représente :',
        options: [
          'La pente de f en a',
          "L'aire algébrique entre la courbe et l'axe des abscisses",
          'La valeur maximale de f',
          'La longueur de la courbe',
        ],
        correctIndex: 1,
        explanation:
          "L'intégrale définie calcule l'aire algébrique (signée) sous la courbe entre a et b.",
      },
    ],
  },
  'phys-ch1': {
    id:           'phys-ch1',
    title:        'Mécanique du point',
    subject:      'Physique-Chimie',
    subjectColor: '#40916C',
    questions: [
      {
        id: 'q1',
        question: "La deuxième loi de Newton s'écrit :",
        options: ['F = mv', 'F = ma', 'F = m/a', 'F = mv²'],
        correctIndex: 1,
        explanation:
          "La 2ème loi de Newton : ΣF = ma, où a est l'accélération du centre de masse.",
      },
      {
        id: 'q2',
        question: "L'unité SI de la force est :",
        options: ['Joule (J)', 'Watt (W)', 'Newton (N)', 'Pascal (Pa)'],
        correctIndex: 2,
        explanation: 'La force se mesure en Newton (N). 1 N = 1 kg·m/s².',
      },
      {
        id: 'q3',
        question: 'Un objet en chute libre (sans frottement) a une accélération de :',
        options: [
          '0 m/s²',
          '9,8 m/s² vers le haut',
          '9,8 m/s² vers le bas',
          'Variable selon la masse',
        ],
        correctIndex: 2,
        explanation:
          "g ≈ 9,8 m/s² vers le bas, indépendamment de la masse (principe de Galilée).",
      },
      {
        id: 'q4',
        question: "L'inertie d'un objet est liée à sa :",
        options: ['Vitesse', 'Masse', 'Position', 'Température'],
        correctIndex: 1,
        explanation:
          "L'inertie est la résistance au changement de mouvement, proportionnelle à la masse.",
      },
    ],
  },
  'phys-ch2': {
    id:           'phys-ch2',
    title:        'Électricité — dipôles',
    subject:      'Physique-Chimie',
    subjectColor: '#40916C',
    questions: [
      {
        id: 'q1',
        question: "La loi d'Ohm s'écrit :",
        options: ['U = R/I', 'U = RI', 'R = UI', 'I = RU'],
        correctIndex: 1,
        explanation:
          "U = RI, où U est la tension (V), R la résistance (Ω) et I l'intensité (A).",
      },
      {
        id: 'q2',
        question: 'En série, les résistances s\'additionnent selon :',
        options: [
          'R_eq = R1 × R2',
          '1/R_eq = 1/R1 + 1/R2',
          'R_eq = R1 + R2',
          'R_eq = (R1 + R2)/2',
        ],
        correctIndex: 2,
        explanation:
          'En série : R_eq = R1 + R2 + ... La résistance totale est la somme des résistances.',
      },
    ],
  },
  'svt-ch1': {
    id:           'svt-ch1',
    title:        'Génétique et hérédité',
    subject:      'SVT',
    subjectColor: '#1B4332',
    questions: [
      {
        id: 'q1',
        question: "L'ADN est constitué de :",
        options: ['Acides aminés', 'Nucléotides', 'Acides gras', 'Glucides'],
        correctIndex: 1,
        explanation: "L'ADN (acide désoxyribonucléique) est un polymère de nucléotides.",
      },
      {
        id: 'q2',
        question: 'Le génotype est :',
        options: [
          "L'aspect physique d'un individu",
          "L'ensemble des allèles d'un individu",
          "L'environnement de l'individu",
          'La séquence de protéines',
        ],
        correctIndex: 1,
        explanation:
          'Le génotype = constitution allélique. Le phénotype = expression observable.',
      },
      {
        id: 'q3',
        question: 'Combien de chromosomes possède une cellule somatique humaine ?',
        options: ['23', '44', '46', '48'],
        correctIndex: 2,
        explanation: '46 chromosomes (23 paires) dans les cellules somatiques humaines.',
      },
    ],
  },
  'svt-ch2': {
    id:           'svt-ch2',
    title:        'La réaction immunitaire',
    subject:      'SVT',
    subjectColor: '#1B4332',
    questions: [
      {
        id: 'q1',
        question: 'Les lymphocytes B produisent :',
        options: ['Des antigènes', 'Des anticorps', 'Des enzymes digestives', 'Des hormones'],
        correctIndex: 1,
        explanation:
          "Les lymphocytes B (plasmocytes) sécrètent des anticorps spécifiques à l'antigène.",
      },
      {
        id: 'q2',
        question: 'La réponse immunitaire spécifique est aussi appelée :',
        options: ['Immunité innée', 'Phagocytose', 'Immunité adaptative', 'Inflammation'],
        correctIndex: 2,
        explanation:
          "L'immunité adaptative (spécifique) s'adapte à chaque pathogène via lymphocytes B et T.",
      },
      {
        id: 'q3',
        question: 'Un antigène est :',
        options: [
          'Une molécule produite par les globules blancs',
          'Toute molécule reconnue comme étrangère par le système immunitaire',
          'Un type de vaccin',
          'Une protéine de membrane des lymphocytes',
        ],
        correctIndex: 1,
        explanation:
          "Un antigène est une molécule (souvent étrangère) reconnue et combattue par le système immunitaire.",
      },
    ],
  },
  'philo-ch1': {
    id:           'philo-ch1',
    title:        "La conscience et l'inconscient",
    subject:      'Philosophie',
    subjectColor: '#52B788',
    questions: [
      {
        id: 'q1',
        question: 'Pour Descartes, la conscience est avant tout :',
        options: [
          'Une illusion',
          'La certitude du cogito : "je pense donc je suis"',
          "Un produit de l'inconscient",
          'Une construction sociale',
        ],
        correctIndex: 1,
        explanation:
          'Le cogito cartésien (cogito ergo sum) est le fondement de la certitude subjective.',
      },
      {
        id: 'q2',
        question: 'Freud divise le psychisme en trois instances. Lesquelles ?',
        options: [
          'Corps, âme, esprit',
          'Raison, émotion, instinct',
          'Ça, Moi, Surmoi',
          'Conscient, préconscient, subconscient',
        ],
        correctIndex: 2,
        explanation:
          'La deuxième topique freudienne distingue le Ça (pulsions), le Moi (réalité) et le Surmoi (morale).',
      },
    ],
  },
  'arabic-ch1': {
    id:           'arabic-ch1',
    title:        'التعبير والإنشاء',
    subject:      'Langue Arabe',
    subjectColor: '#74C69D',
    questions: [
      {
        id: 'q1',
        question: 'ما هو الفرق بين التعبير الشفهي والتعبير الكتابي؟',
        options: [
          'لا فرق بينهما',
          'الشفهي يعتمد على الصوت والكتابي على الرموز المكتوبة',
          'الكتابي أسهل من الشفهي',
          'الشفهي يستخدم في الكتب فقط',
        ],
        correctIndex: 1,
        explanation:
          'التعبير الشفهي يُنجز بالصوت والنطق، أما الكتابي فيعتمد على الكتابة والرموز.',
      },
    ],
  },
  'english-ch1': {
    id:           'english-ch1',
    title:        'Reading Comprehension',
    subject:      'Anglais',
    subjectColor: '#B7E4C7',
    questions: [
      {
        id: 'q1',
        question: 'What is the main purpose of a topic sentence?',
        options: [
          'To conclude a paragraph',
          'To introduce the main idea of a paragraph',
          'To provide supporting details',
          'To transition between paragraphs',
        ],
        correctIndex: 1,
        explanation:
          'A topic sentence states the main idea of a paragraph and sets the direction for the supporting sentences.',
      },
      {
        id: 'q2',
        question: 'Which reading strategy helps you understand unfamiliar words?',
        options: ['Skimming', 'Context clues', 'Scanning', 'Summarising'],
        correctIndex: 1,
        explanation:
          'Context clues use surrounding words and sentences to infer the meaning of unknown vocabulary.',
      },
    ],
  },
}