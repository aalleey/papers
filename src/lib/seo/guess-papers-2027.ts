import { SEO_BOARDS, SEO_CLASSES, type SeoClassItem } from "./seoData";

export type GuessPaperClassNumber = 9 | 10 | 11 | 12;

export interface GuessPaperSubjectItem {
  slug: string;
  name: string;
  shortName: string;
  urduName: string;
  stream: "Science" | "Compulsory";
  classes: GuessPaperClassNumber[];
}

export interface GuessPaperMarksBreakdown {
  totalMarks: number;
  mcqMarks: number;
  shortMarks: number;
  longMarks: number;
  timeAllowed: string;
}

export interface GuessPaperChapterItem {
  number: string;
  title: string;
  priority: "Very High" | "High";
  focus: string;
  expectedQuestions: string;
}

export interface GuessPaperFaq {
  q: string;
  a: string;
}

export interface GuessPaperLinks {
  canonical: string;
  selectQuestions: string;
  notes: string;
  modelPapers: string;
  pairingScheme: string;
  paperGenerator: string | null;
}

export interface GuessPaperEntry {
  cls: SeoClassItem;
  subject: GuessPaperSubjectItem;
  marks: GuessPaperMarksBreakdown;
  highYieldChapters: GuessPaperChapterItem[];
  examTips: string[];
  faqs: GuessPaperFaq[];
  links: GuessPaperLinks;
  title: string;
  description: string;
}

export const GUESS_PAPER_CLASSES: SeoClassItem[] = SEO_CLASSES;

export const GUESS_PAPER_BOARDS = [
  ...SEO_BOARDS,
  {
    slug: "fbise-islamabad",
    name: "FBISE Islamabad",
    city: "Islamabad",
    urduName: "فیڈرل بورڈ اسلام آباد",
    districts: "Islamabad Capital Territory, Cantonments, Garrisons & Overseas Pakistani Schools",
  },
] as const;

export const GUESS_PAPER_SUBJECTS: GuessPaperSubjectItem[] = [
  {
    slug: "physics",
    name: "Physics",
    shortName: "Physics",
    urduName: "طبیعیات",
    stream: "Science",
    classes: [9, 10, 11, 12],
  },
  {
    slug: "chemistry",
    name: "Chemistry",
    shortName: "Chemistry",
    urduName: "کیمیا",
    stream: "Science",
    classes: [9, 10, 11, 12],
  },
  {
    slug: "biology",
    name: "Biology",
    shortName: "Biology",
    urduName: "حیاتیات",
    stream: "Science",
    classes: [9, 10, 11, 12],
  },
  {
    slug: "mathematics",
    name: "Mathematics",
    shortName: "Math",
    urduName: "ریاضی",
    stream: "Science",
    classes: [9, 10, 11, 12],
  },
  {
    slug: "computer-science",
    name: "Computer Science",
    shortName: "Computer",
    urduName: "کمپیوٹر سائنس",
    stream: "Science",
    classes: [9, 10, 11, 12],
  },
  {
    slug: "english",
    name: "English",
    shortName: "English",
    urduName: "انگریزی",
    stream: "Compulsory",
    classes: [9, 10, 11, 12],
  },
  {
    slug: "urdu",
    name: "Urdu",
    shortName: "Urdu",
    urduName: "اردو",
    stream: "Compulsory",
    classes: [9, 10, 11, 12],
  },
  {
    slug: "islamiat",
    name: "Islamiat",
    shortName: "Islamiat",
    urduName: "اسلامیات",
    stream: "Compulsory",
    classes: [9, 10, 11, 12],
  },
  {
    slug: "pak-studies",
    name: "Pak Studies",
    shortName: "Pak Studies",
    urduName: "مطالعہ پاکستان",
    stream: "Compulsory",
    classes: [9, 10, 11, 12],
  },
];

const PAPER_GENERATOR_SUBJECT_SLUGS = new Set([
  "physics",
  "chemistry",
  "biology",
  "mathematics",
  "computer-science",
  "english",
  "urdu",
]);

function getMarksBreakdown(
  classNumber: GuessPaperClassNumber,
  subjectSlug: string
): GuessPaperMarksBreakdown {
  const isInter = classNumber === 11 || classNumber === 12;

  switch (subjectSlug) {
    case "physics":
    case "chemistry":
    case "biology":
      return isInter
        ? { totalMarks: 85, mcqMarks: 17, shortMarks: 44, longMarks: 24, timeAllowed: "3 Hours" }
        : { totalMarks: 60, mcqMarks: 12, shortMarks: 30, longMarks: 18, timeAllowed: "2 Hours" };
    case "mathematics":
      return isInter
        ? { totalMarks: 100, mcqMarks: 20, shortMarks: 50, longMarks: 30, timeAllowed: "3 Hours" }
        : { totalMarks: 75, mcqMarks: 15, shortMarks: 36, longMarks: 24, timeAllowed: "2.5 Hours" };
    case "computer-science":
      return isInter
        ? { totalMarks: 75, mcqMarks: 15, shortMarks: 36, longMarks: 24, timeAllowed: "2.5 Hours" }
        : { totalMarks: 50, mcqMarks: 10, shortMarks: 24, longMarks: 16, timeAllowed: "2 Hours" };
    case "english":
      return isInter
        ? { totalMarks: 100, mcqMarks: 20, shortMarks: 24, longMarks: 56, timeAllowed: "3 Hours" }
        : { totalMarks: 75, mcqMarks: 19, shortMarks: 10, longMarks: 46, timeAllowed: "2.5 Hours" };
    case "urdu":
      return isInter
        ? { totalMarks: 100, mcqMarks: 20, shortMarks: 20, longMarks: 60, timeAllowed: "3 Hours" }
        : { totalMarks: 75, mcqMarks: 15, shortMarks: 10, longMarks: 50, timeAllowed: "2.5 Hours" };
    case "islamiat":
    case "pak-studies":
    default:
      return { totalMarks: 50, mcqMarks: 10, shortMarks: 24, longMarks: 16, timeAllowed: "2 Hours" };
  }
}

const HIGH_YIELD_CHAPTERS: Record<string, GuessPaperChapterItem[]> = {
  "9th-class:physics": [
    { number: "Ch 2", title: "Kinematics", priority: "Very High", focus: "Equations of motion derivations & velocity-time graphs", expectedQuestions: "2 MCQs, 3 Short, 1 Long/Numerical" },
    { number: "Ch 3", title: "Dynamics", priority: "Very High", focus: "Newton's laws, momentum conservation & tension numericals", expectedQuestions: "2 MCQs, 3 Short, 1 Long/Numerical" },
    { number: "Ch 4", title: "Turning Effect of Forces", priority: "High", focus: "Resolution of forces, torque & conditions of equilibrium", expectedQuestions: "1 MCQ, 2 Short, 1 Numerical" },
    { number: "Ch 6", title: "Work and Energy", priority: "Very High", focus: "Kinetic/potential energy interconversion, power & efficiency", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 7", title: "Properties of Matter", priority: "High", focus: "Pascal's law, Archimedes principle & Hooke's law", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 8", title: "Thermal Properties of Matter", priority: "High", focus: "Specific heat capacity, latent heat & linear thermal expansion", expectedQuestions: "1 MCQ, 3 Short, 1 Numerical" },
  ],
  "10th-class:physics": [
    { number: "Ch 10", title: "Simple Harmonic Motion & Waves", priority: "Very High", focus: "Simple pendulum, mass-spring system & ripple tank", expectedQuestions: "2 MCQs, 3 Short, 1 Long/Numerical" },
    { number: "Ch 12", title: "Geometrical Optics", priority: "Very High", focus: "Spherical mirrors, refraction, total internal reflection & lens numericals", expectedQuestions: "2 MCQs, 3 Short, 1 Long/Numerical" },
    { number: "Ch 13", title: "Electrostatics", priority: "High", focus: "Coulomb's law, electric field & series/parallel capacitors", expectedQuestions: "2 MCQs, 3 Short, 1 Numerical" },
    { number: "Ch 14", title: "Current Electricity", priority: "Very High", focus: "Ohm's law, Joule's law, resistance combinations & kWh numericals", expectedQuestions: "2 MCQs, 3 Short, 1 Long/Numerical" },
    { number: "Ch 15", title: "Electromagnetism", priority: "High", focus: "DC motor, electromagnetic induction & transformer", expectedQuestions: "1 MCQ, 2 Short, 1 Long" },
    { number: "Ch 18", title: "Atomic & Nuclear Physics", priority: "High", focus: "Radioactivity, half-life numericals & nuclear fission/fusion", expectedQuestions: "1 MCQ, 3 Short, 1 Long" },
  ],
  "11th-class:physics": [
    { number: "Ch 2", title: "Vectors and Equilibrium", priority: "Very High", focus: "Vector addition by rectangular components, scalar & vector product", expectedQuestions: "2 MCQs, 3 Short, 1 Long/Numerical" },
    { number: "Ch 3", title: "Motion and Force", priority: "Very High", focus: "Elastic collision in one dimension & projectile motion derivations", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Numerical" },
    { number: "Ch 4", title: "Work and Energy", priority: "High", focus: "Absolute potential energy, escape velocity & work-energy principle", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 5", title: "Circular Motion", priority: "Very High", focus: "Centripetal force, rotational kinetic energy & geostationary orbits", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Numerical" },
    { number: "Ch 8", title: "Waves", priority: "Very High", focus: "Speed of sound (Laplace correction), stationary waves & Doppler effect", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Numerical" },
    { number: "Ch 11", title: "Heat and Thermodynamics", priority: "Very High", focus: "Carnot engine efficiency, Cp - Cv = R & kinetic theory of gases", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Numerical" },
  ],
  "12th-class:physics": [
    { number: "Ch 12", title: "Electrostatics", priority: "Very High", focus: "Gauss's law applications, electric potential & Millikan's method", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Numerical" },
    { number: "Ch 13", title: "Current Electricity", priority: "High", focus: "Kirchhoff's rules, Wheatstone bridge & potentiometer", expectedQuestions: "2 MCQs, 3 Short, 1 Long/Numerical" },
    { number: "Ch 14", title: "Electromagnetism", priority: "Very High", focus: "Ampere's law, e/m ratio of electron & CRO / galvanometer conversion", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Numerical" },
    { number: "Ch 15", title: "Electromagnetic Induction", priority: "Very High", focus: "Motional EMF, Faraday's law, AC generator & transformer", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Numerical" },
    { number: "Ch 16", title: "Alternating Current", priority: "High", focus: "RLC series resonance circuit, impedance & three-phase AC", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 19", title: "Dawn of Modern Physics", priority: "Very High", focus: "Photoelectric effect, Compton effect & de Broglie wavelength", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Numerical" },
  ],
  "9th-class:chemistry": [
    { number: "Ch 1", title: "Fundamentals of Chemistry", priority: "Very High", focus: "Mole & Avogadro's number numericals, empirical vs molecular formula", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 2", title: "Structure of Atoms", priority: "Very High", focus: "Rutherford vs Bohr atomic model, isotopes & electronic configuration", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 4", title: "Structure of Molecules", priority: "Very High", focus: "Ionic, covalent & coordinate covalent bonding with dot-cross diagrams", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 5", title: "Physical States of Matter", priority: "High", focus: "Boyle's law, Charles's law numericals & evaporation factors", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 6", title: "Solutions", priority: "High", focus: "Molarity calculations, solubility & comparison of solution/colloid/suspension", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 7", title: "Electrochemistry", priority: "Very High", focus: "Oxidation numbers, Nelson's cell & electroplating of chromium/silver", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
  ],
  "10th-class:chemistry": [
    { number: "Ch 9", title: "Chemical Equilibrium", priority: "Very High", focus: "Law of Mass Action, Kc units & macroscopic characteristics", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 10", title: "Acids, Bases and Salts", priority: "Very High", focus: "Bronsted-Lowry & Lewis concepts, pH scale & preparation of salts", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 12", title: "Hydrocarbons", priority: "Very High", focus: "Alkanes, alkenes & alkynes preparation, halogenation & uses", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 13", title: "Biochemistry", priority: "High", focus: "Carbohydrates, proteins, lipids, vitamins & DNA/RNA", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 15", title: "Water", priority: "High", focus: "Hardness of water (temporary/permanent) & removal methods", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 16", title: "Chemical Industries", priority: "Very High", focus: "Solvay's process, Haber-urea manufacture & fractional distillation of petroleum", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
  ],
  "11th-class:chemistry": [
    { number: "Ch 1", title: "Basic Concepts", priority: "Very High", focus: "Combustion analysis, limiting reactant & stoichiometry numericals", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Numerical" },
    { number: "Ch 3", title: "Gases", priority: "Very High", focus: "Ideal gas equation, Dalton's law, Van der Waals equation & plasma", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Numerical" },
    { number: "Ch 5", title: "Atomic Structure", priority: "Very High", focus: "Bohr's radius/energy derivations, quantum numbers & Millikan's drop", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 6", title: "Chemical Bonding", priority: "Very High", focus: "VSEPR theory, hybridization (sp3, sp2, sp) & MOT diagrams", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 7", title: "Thermochemistry", priority: "High", focus: "Hess's law, Born-Haber cycle & bomb calorimeter", expectedQuestions: "2 MCQs, 3 Short, 1 Long/Numerical" },
    { number: "Ch 8", title: "Chemical Equilibrium", priority: "Very High", focus: "Le Chatelier's principle, buffer solutions & solubility product (Ksp)", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Numerical" },
  ],
  "12th-class:chemistry": [
    { number: "Ch 1", title: "Periodic Classification of Elements", priority: "High", focus: "Periodic trends, hydrides, halides & anomalous behavior of hydrogen", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 2", title: "s-Block Elements", priority: "Very High", focus: "Down's cell, Nelson's diaphragm cell & peculiar behavior of Lithium/Beryllium", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 7", title: "Fundamental Principles of Organic Chemistry", priority: "Very High", focus: "Cracking, reforming, hybridization of carbon & isomerism", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 8", title: "Aliphatic Hydrocarbons", priority: "Very High", focus: "Kolbe's electrolytic method, halogenation & acidic nature of alkynes", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 9", title: "Aromatic Hydrocarbons", priority: "Very High", focus: "Stability of benzene, Friedel-Crafts alkylation/acylation & orientation", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 12", title: "Aldehydes and Ketones", priority: "Very High", focus: "Aldol condensation, Cannizzaro's reaction & nucleophilic addition mechanisms", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
  ],
  "9th-class:biology": [
    { number: "Ch 1", title: "Introduction to Biology", priority: "Very High", focus: "Branches of biology, Muslim scientists & levels of biological organization", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 4", title: "Cells and Tissues", priority: "Very High", focus: "Mitochondria, plastids, fluid mosaic model & animal/plant tissues", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 6", title: "Enzymes", priority: "High", focus: "Lock & key vs induced fit model, factors affecting enzyme activity", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 7", title: "Bioenergetics", priority: "Very High", focus: "Mechanism of photosynthesis (light/dark reactions) & aerobic respiration", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 8", title: "Nutrition", priority: "High", focus: "Human digestive system, liver functions & malnutrition disorders", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 9", title: "Transport", priority: "Very High", focus: "Human heart structure, transpiration pull & blood groups/disorders", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
  ],
  "10th-class:biology": [
    { number: "Ch 10", title: "Gaseous Exchange", priority: "High", focus: "Human respiratory system, breathing mechanism & respiratory disorders", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 11", title: "Homeostasis", priority: "Very High", focus: "Structure of nephron, urine formation & dialysis / kidney stones", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 12", title: "Coordination and Control", priority: "Very High", focus: "Human brain, reflex arc, eye/ear defects & endocrine glands", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 13", title: "Support and Movement", priority: "High", focus: "Human skeleton, joints, antagonistic muscles & osteoporosis/arthritis", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 14", title: "Reproduction", priority: "Very High", focus: "Binary fission, pollination, seed germination & gametogenesis", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 15", title: "Inheritance", priority: "Very High", focus: "Mendel's laws of segregation & independent assortment, Watson-Crick DNA", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
  ],
  "11th-class:biology": [
    { number: "Ch 2", title: "Biological Molecules", priority: "Very High", focus: "Importance of water, proteins structure, acylglycerols & Watson-Crick DNA", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 4", title: "The Cell", priority: "Very High", focus: "Plasma membrane, Golgi apparatus, lysosomes & mitochondria", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 5", title: "Variety of Life", priority: "High", focus: "Lytic/lysogenic cycle of bacteriophage, HIV life cycle & hepatitis", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 8", title: "Fungi", priority: "High", focus: "Nutrition in fungi, sexual/asexual reproduction & economic importance", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 11", title: "Bioenergetics", priority: "Very High", focus: "Non-cyclic phosphorylation, Calvin cycle & Krebs cycle", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 14", title: "Transport", priority: "Very High", focus: "Pressure flow theory, cardiac cycle, ECG & lymphatic system", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
  ],
  "12th-class:biology": [
    { number: "Ch 15", title: "Homeostasis", priority: "Very High", focus: "Osmoregulation in plants/animals, urea cycle & nephron counter-current", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 16", title: "Support and Movement", priority: "Very High", focus: "Sliding filament model, bone repair & human axial/appendicular skeleton", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 17", title: "Coordination and Control", priority: "Very High", focus: "Nerve impulse transmission, pituitary/thyroid hormones & nervous disorders", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 18", title: "Reproduction", priority: "High", focus: "Photoperiodism, female reproductive cycle & sexually transmitted diseases", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 20", title: "Chromosomes and DNA", priority: "Very High", focus: "Meselson-Stahl experiment, DNA replication, transcription & translation", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 22", title: "Variation and Genetics", priority: "Very High", focus: "ABO blood groups, Rh factor, epistasis & sex-linked inheritance (hemophilia)", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
  ],
  "9th-class:mathematics": [
    { number: "Unit 1", title: "Matrices and Determinants", priority: "Very High", focus: "Cramer's rule & Matrix inversion method (Ex 1.6 guaranteed long)", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Unit 2", title: "Real and Complex Numbers", priority: "Very High", focus: "Laws of exponents (Ex 2.4) & complex number operations (Ex 2.6)", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Unit 3", title: "Logarithms", priority: "Very High", focus: "Laws of logarithms & log-table calculation (Ex 3.4 guaranteed long)", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Unit 4", title: "Algebraic Expressions & Formulas", priority: "High", focus: "Rationalization & cubic formulas (Ex 4.2, Ex 4.4)", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Unit 5", title: "Factorization", priority: "High", focus: "Remainder & Factor theorem (Ex 5.3, Ex 5.4)", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Unit 12", title: "Line Bisectors & Angle Bisectors", priority: "Very High", focus: "Compulsory 8-mark Board Theorems (12.1.1 to 12.1.6)", expectedQuestions: "1 MCQ, 2 Short, 1 Compulsory Theorem" },
  ],
  "10th-class:mathematics": [
    { number: "Unit 1", title: "Quadratic Equations", priority: "Very High", focus: "Completing square, quadratic formula & radical equations (Ex 1.1, 1.3, 1.4)", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Unit 2", title: "Theory of Quadratic Equations", priority: "Very High", focus: "Cube roots of unity (omega), synthetic division & discriminant (Ex 2.2, 2.6)", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Unit 3", title: "Variations", priority: "Very High", focus: "Componendo-Dividendo theorem (Ex 3.4) & K-method (Ex 3.6)", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Unit 4", title: "Partial Fractions", priority: "Very High", focus: "Resolution into partial fractions (Ex 4.1, 4.2, 4.3)", expectedQuestions: "2 MCQs, 2 Short, 1 Long" },
    { number: "Unit 6", title: "Basic Statistics", priority: "High", focus: "Arithmetic mean, variance & standard deviation (Ex 6.2, 6.3)", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Unit 9", title: "Chords of a Circle", priority: "Very High", focus: "Compulsory 8-mark Circle Theorems (Theorem 9.1 to 9.5)", expectedQuestions: "1 MCQ, 2 Short, 1 Compulsory Theorem" },
  ],
  "11th-class:mathematics": [
    { number: "Ch 3", title: "Matrices and Determinants", priority: "Very High", focus: "Determinant properties (Ex 3.3), rank & system of linear equations (Ex 3.5)", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 4", title: "Quadratic Equations", priority: "High", focus: "Cube roots of unity, reciprocal equations & nature of roots (Ex 4.4, 4.6)", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 6", title: "Sequences and Series", priority: "Very High", focus: "AP, GP, HP means & summation of series (Ex 6.4, 6.6, 6.10)", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 8", title: "Mathematical Induction & Binomial Theorem", priority: "Very High", focus: "Mathematical induction (Ex 8.1) & binomial series (Ex 8.2, 8.3)", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 10", title: "Trigonometric Identities", priority: "Very High", focus: "Fundamental law, double/half angle identities (Ex 10.2, 10.3, 10.4)", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 12", title: "Application of Trigonometry", priority: "Very High", focus: "Law of cosines/sines, area of triangle & circum/in-radius (Ex 12.6, 12.8)", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
  ],
  "12th-class:mathematics": [
    { number: "Ch 1", title: "Functions and Limits", priority: "Very High", focus: "Sandwich theorem, e-limits & continuity at a point (Ex 1.3, 1.4)", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 2", title: "Differentiation", priority: "Very High", focus: "Chain rule, implicit differentiation, Maclaurin series & maxima/minima", expectedQuestions: "4 MCQs, 8 Short, 1 Long" },
    { number: "Ch 3", title: "Integration", priority: "Very High", focus: "Integration by parts, substitution, definite integrals & differential equations", expectedQuestions: "4 MCQs, 8 Short, 2 Long" },
    { number: "Ch 4", title: "Introduction to Analytic Geometry", priority: "Very High", focus: "Equation of straight lines, angle between lines & homogeneous equations", expectedQuestions: "3 MCQs, 5 Short, 1 Long" },
    { number: "Ch 6", title: "Conic Section", priority: "Very High", focus: "Circle tangent/normal, parabola, ellipse & hyperbola standard forms", expectedQuestions: "3 MCQs, 6 Short, 1 Long" },
    { number: "Ch 7", title: "Vectors", priority: "High", focus: "Dot/cross product, scalar triple product & work/moment applications", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
  ],
  "9th-class:computer-science": [
    { number: "Unit 1", title: "Problem Solving", priority: "Very High", focus: "Flowchart symbols, algorithm design, trace table & verification/validation", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Unit 2", title: "Binary System", priority: "Very High", focus: "Decimal/Binary/Hexadecimal conversions, Boolean truth tables & logic laws", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Unit 3", title: "Networks", priority: "Very High", focus: "Network topologies (star/bus/ring/mesh), TCP/IP layers & IPv4/IPv6", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Unit 4", title: "Data and Privacy", priority: "High", focus: "Encryption (Caesar/Vigenere cipher), phishing, DoS attacks & software piracy", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Unit 5", title: "Designing Website", priority: "High", focus: "HTML tags, lists, tables, hyperlinks & image embedding", expectedQuestions: "2 MCQs, 3 Short" },
  ],
  "10th-class:computer-science": [
    { number: "Unit 1", title: "Introduction to Programming", priority: "High", focus: "IDE, C language structure, data types, constants & variable naming rules", expectedQuestions: "2 MCQs, 4 Short" },
    { number: "Unit 2", title: "User Interaction", priority: "Very High", focus: "printf/scanf format specifiers, escape sequences & operator precedence", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Unit 3", title: "Conditional Logic", priority: "Very High", focus: "if, if-else, nested if programs & tracing output of C snippets", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Program" },
    { number: "Unit 4", title: "Data and Repetition", priority: "Very High", focus: "for/nested loops, arrays declaration/traversal & C loop programs", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Program" },
    { number: "Unit 5", title: "Functions", priority: "High", focus: "Built-in vs user-defined functions, arguments, return values & scope", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
  ],
  "11th-class:computer-science": [
    { number: "Ch 1", title: "Basics of Information Technology", priority: "Very High", focus: "SDLC phases, impact/non-impact printers & input/output devices", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 2", title: "Information Networks", priority: "Very High", focus: "OSI model 7 layers, LAN/WAN, network topologies & protocols", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 3", title: "Data Communications", priority: "Very High", focus: "Transmission modes, guided/unguided media & synchronous/asynchronous", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 5", title: "Computer Architecture", priority: "Very High", focus: "CPU components, system buses, registers, RAM/ROM & fetch-execute cycle", expectedQuestions: "2 MCQs, 5 Short, 1 Long" },
    { number: "Ch 6", title: "Security, Copyright and the Law", priority: "High", focus: "Computer viruses, antivirus, data backup & copyright act", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
  ],
  "12th-class:computer-science": [
    { number: "Ch 1", title: "Data Basics", priority: "Very High", focus: "File processing vs DBMS, database models & objectives of database", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 3", title: "Database Design Process", priority: "Very High", focus: "ERD diagrams, cardinality/modality & database design phases", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 4", title: "Data Integrity and Normalization", priority: "High", focus: "1NF, 2NF, 3NF normalization & functional/transitive dependencies", expectedQuestions: "2 MCQs, 3 Short, 1 Long" },
    { number: "Ch 11", title: "Decision Constructs (C)", priority: "Very High", focus: "if-else-if, switch statement & conditional operator programs", expectedQuestions: "2 MCQs, 4 Short, 1 Long/Program" },
    { number: "Ch 12", title: "Loop Constructs (C)", priority: "Very High", focus: "while, do-while, for loops, sentinel loops & pattern/series C programs", expectedQuestions: "3 MCQs, 5 Short, 1 Long/Program" },
    { number: "Ch 13", title: "Functions in C", priority: "High", focus: "Function prototype, call by value, local/global/static variables", expectedQuestions: "2 MCQs, 3 Short" },
  ],
  "9th-class:english": [
    { number: "Lessons 1-4", title: "The Saviour of Mankind, Patriotism & Hazrat Asma (R.A)", priority: "Very High", focus: "Urdu translation paragraphs, comprehension Q&As & glossary MCQs", expectedQuestions: "5 MCQs, 3 Short, 1 Translation" },
    { number: "Poems", title: "Daffodils & Stopping by Woods on a Snowy Evening", priority: "Very High", focus: "5-mark Summary (100% expected) & stanza paraphrasing", expectedQuestions: "1 Compulsory Summary" },
    { number: "Letters", title: "High-Yield Letters (Mother, Father, Friend, Bookseller)", priority: "Very High", focus: "8-mark Letter / Story / Dialogue section", expectedQuestions: "1 Long (8 Marks)" },
    { number: "Grammar", title: "Active/Passive Voice, Correct Form of Verb & Sentences", priority: "Very High", focus: "5-mark Active/Passive + 5-mark Verb Form MCQs + Urdu-to-English sentences", expectedQuestions: "10 MCQs, 10 Marks Grammar" },
  ],
  "10th-class:english": [
    { number: "Lessons 1-6", title: "Hazrat Muhammad (SAW) Embodiment of Justice, Try Again, First Aid", priority: "Very High", focus: "Translation into Urdu, textbook short questions & vocabulary MCQs", expectedQuestions: "6 MCQs, 4 Short, 1 Translation" },
    { number: "Poems", title: "Try Again, The Rain & Peace", priority: "Very High", focus: "5-mark Poem Summary (Try Again & Peace most repeated)", expectedQuestions: "1 Compulsory Summary" },
    { number: "Essays", title: "My Last Day at School, Sports & Games, Courtesy, Quaid-e-Azam", priority: "Very High", focus: "15-mark Essay writing with relevant quotations", expectedQuestions: "1 Long (15 Marks)" },
    { number: "Grammar", title: "Direct/Indirect Narration, Pair of Words & Translation Paragraph", priority: "Very High", focus: "5-mark Direct/Indirect + 5-mark Pair of Words + 8-mark Urdu-to-English paragraph", expectedQuestions: "18 Marks High-Scoring" },
  ],
  "11th-class:english": [
    { number: "Book I", title: "Button Button, Clearing in the Sky, Dark They Were & The Piece of String", priority: "Very High", focus: "Short Q&As, synonyms MCQs & 15-mark Urdu translation passage", expectedQuestions: "10 MCQs, 6 Short, 1 Translation" },
    { number: "Book III", title: "Plays (Heat Lightning, Visit to a Small Planet, The Oyster and the Pearl)", priority: "Very High", focus: "Short questions & punctuation passage", expectedQuestions: "5 Short, 1 Punctuation" },
    { number: "Poems", title: "The Rain, Night Mail, O Where Are You Going, Ozymandias", priority: "Very High", focus: "Stanza reference-to-context explanation & poem short questions", expectedQuestions: "1 Stanza + 4 Short" },
    { number: "Composition", title: "Moral Stories, Applications/Letters & Pair of Words", priority: "Very High", focus: "Greed is a Curse, Union is Strength, Fee Concession / Character Certificate", expectedQuestions: "25 Marks Composition" },
  ],
  "12th-class:english": [
    { number: "Book II (I)", title: "The Dying Sun, Using the Scientific Method, Why Boys Fail in College", priority: "Very High", focus: "Short questions & synonym MCQs", expectedQuestions: "6 MCQs, 6 Short" },
    { number: "Book II (II)", title: "Heroes: First Year at Harrow, Hitch-Hiking Across the Sahara, Sir Alexander Fleming", priority: "Very High", focus: "Biographical short Q&As & Mustapha Kamal", expectedQuestions: "4 MCQs, 6 Short" },
    { number: "Novel", title: "Good-Bye Mr. Chips (Chapters 1-18)", priority: "Very High", focus: "Brookfield, Katherine Bridges, Ralston quarrel & Chips's humor (16 marks)", expectedQuestions: "8 Short Questions" },
    { number: "Composition", title: "Essays, Idioms/Phrasal Verbs & Urdu-to-English Passage", priority: "Very High", focus: "My Aim in Life, Terrorism, Science & Society, Co-Education + 15-mark Translation", expectedQuestions: "40 Marks Composition" },
  ],
  "9th-class:urdu": [
    { number: "Nasr", title: "Hijrat-e-Nabvi, Mirza Ghalib, Kahili, Panchait & Imtihan", priority: "Very High", focus: "Sabaq ka Khulasa (5 marks) & Siaq-o-Sabaq Tashreeh (10 marks)", expectedQuestions: "5 MCQs, 1 Khulasa, 2 Tashreeh" },
    { number: "Nazmein", title: "Hamd, Naat, Barsaat Ki Baharein & Pewasta Reh Shajar Se", priority: "Very High", focus: "Nazm ka Markazi Khayal / Khulasa (5 marks) & Ashaar Tashreeh", expectedQuestions: "3 MCQs, 3 Ashaar, 1 Khulasa" },
    { number: "Ghazaliyat", title: "Mir Taqi Mir, Haider Ali Atish & Bahadur Shah Zafar", priority: "High", focus: "Ghazal ashaar tashreeh with poet reference", expectedQuestions: "2 MCQs, 2 Ashaar" },
    { number: "Inshaiya", title: "Khat / Darkhwast, Kahani / Mukalma & Jumlon ki Durustagi", priority: "Very High", focus: "10-mark Letter/Application + 5-mark Story/Dialogue + 5-mark Grammar", expectedQuestions: "20 Marks High-Scoring" },
  ],
  "10th-class:urdu": [
    { number: "Nasr", title: "Mirza Muhammad Saeed, Nazriya-e-Pakistan, Paristan ki Shehzadi & Chughalkhor", priority: "Very High", focus: "Sabaq ka Khulasa (5 marks) & Ibarat ki Tashreeh (10 marks)", expectedQuestions: "5 MCQs, 1 Khulasa, 2 Tashreeh" },
    { number: "Nazmein", title: "Hamd, Naat, Maidan-e-Karbala Mein Garmi ki Shiddat & Fatima Bint-e-Abdullah", priority: "Very High", focus: "Nazm Ashaar Tashreeh & Markazi Khayal", expectedQuestions: "3 MCQs, 3 Ashaar" },
    { number: "Ghazaliyat", title: "Hasrat Mohani, Jigar Moradabadi & Firaq Gorakhpuri", priority: "High", focus: "Ghazal ashaar tashreeh & radif/qafiya MCQs", expectedQuestions: "2 MCQs, 2 Ashaar" },
    { number: "Mazmoon", title: "High-Yield Essays (Allama Iqbal, Ilm ke Faide, Walidain ka Ehtram, Sehat o Safai)", priority: "Very High", focus: "15-mark Mazmoon Naveesi + 10-mark Tafheem-e-Ibarat", expectedQuestions: "25 Marks High-Scoring" },
  ],
  "11th-class:urdu": [
    { number: "Nasr", title: "Uswa-e-Hasna, Apni Madad Aap, Sir Syed ke Akhlaq o Khasail & Overcoat", priority: "Very High", focus: "Sabaq ka Khulasa (10 marks) & Siaq-o-Sabaq Tashreeh (15 marks)", expectedQuestions: "5 MCQs, 1 Khulasa, 1 Tashreeh" },
    { number: "Nazmein", title: "Hamd, Naat, Tasleem o Raza, Mustaqbil ki Jhalak & Paigham", priority: "Very High", focus: "Nazm ka Khulasa (5 marks) & Band/Ashaar Tashreeh (10 marks)", expectedQuestions: "4 MCQs, 1 Tashreeh, 1 Khulasa" },
    { number: "Ghazaliyat", title: "Mir Taqi Mir, Ghalib, Momin Khan Momin & Faiz Ahmed Faiz", priority: "Very High", focus: "3-shair Ghazal Tashreeh (10 marks)", expectedQuestions: "4 MCQs, 1 Ghazal Tashreeh" },
    { number: "Inshaiya", title: "Mukalma / Rudad, Darkhwast / Raseed & Talkhees Nigari", priority: "Very High", focus: "10-mark Mukalma/Rudad + 10-mark Application/Receipt + 10-mark Precis", expectedQuestions: "30 Marks Composition" },
  ],
  "12th-class:urdu": [
    { number: "Nasr", title: "Manaqib-e-Umar bin Abdul Aziz, Tashkeel-e-Pakistan, Nawab Mohsin-ul-Mulk & Dastak", priority: "Very High", focus: "Sabaq ka Khulasa (10 marks) & Siaq-o-Sabaq Tashreeh (15 marks)", expectedQuestions: "5 MCQs, 1 Khulasa, 1 Tashreeh" },
    { number: "Nazmein", title: "Hamd, Naat, Khuda Sar-Sabz Rakhe, Islami Masawat & Taghayyur", priority: "Very High", focus: "Nazm Ashaar Tashreeh (10 marks) & Khulasa (5 marks)", expectedQuestions: "4 MCQs, 1 Tashreeh, 1 Khulasa" },
    { number: "Ghazaliyat", title: "Khwaja Mir Dard, Mirza Ghalib, Allama Iqbal & Nasir Kazmi", priority: "Very High", focus: "3-shair Ghazal Tashreeh (10 marks) & Grammar MCQs", expectedQuestions: "5 MCQs, 1 Ghazal Tashreeh" },
    { number: "Mazmoon", title: "Essays (Mohsin-e-Insaniyat, Taleem-e-Niswan, Dehshatgardi, Science ke Karishme) & Khatoot", priority: "Very High", focus: "20-mark Mazmoon + 10-mark Khat Naveesi", expectedQuestions: "30 Marks High-Scoring" },
  ],
  "9th-class:islamiat": [
    { number: "Baab 1", title: "Quran-e-Majeed o Hadees-e-Nabvi (SAW)", priority: "Very High", focus: "Taaruf-e-Quran, Hifazat-e-Quran & Selected Ahadith with translation", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Baab 2", title: "Imaniyat o Ibadat", priority: "Very High", focus: "Aqeeda-e-Tauheed, Risalat, Namaz, Roza & Zakat significance", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Baab 3", title: "Seerat-e-Nabvi (SAW)", priority: "Very High", focus: "Fatah Makkah, Ghazwa-e-Hunain, Aam-ul-Wufood & Hazrat Muhammad (SAW) childhood/youth", expectedQuestions: "3 MCQs, 4 Short, 1 Long" },
    { number: "Baab 4-5", title: "Akhlaq o Adab & Husn-e-Muamlat", priority: "High", focus: "Shukr o Qanaat, Amanat o Diyanat, Huqooq-ul-Ibad & Hamsayon ke Huqooq", expectedQuestions: "3 MCQs, 4 Short, 1 Long" },
  ],
  "10th-class:islamiat": [
    { number: "Baab 1", title: "Quran-e-Majeed o Hadees (Surah Al-Ahzab / Mumtahina)", priority: "Very High", focus: "Selected Ayaat & Ahadith translation and brief explanation", expectedQuestions: "3 MCQs, 4 Short, 1 Long" },
    { number: "Baab 2", title: "Imaniyat o Ibadat (Malaika, Kutub, Akhirat & Hajj)", priority: "Very High", focus: "Belief in Angels, Revealed Books, Day of Judgment & Hajj/Jihad", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Baab 3", title: "Seerat-e-Nabvi (SAW)", priority: "Very High", focus: "Ghazwa-e-Tabuk, Hajjat-ul-Wida & Wisal-e-Nabvi (SAW)", expectedQuestions: "3 MCQs, 4 Short, 1 Long" },
    { number: "Baab 4-6", title: "Akhlaq, Muasharat & Hidayat ke Sar-Chashmay", priority: "High", focus: "Ikhlas o Taqwa, Parda-Poshi, Hazrat Imam Zain-ul-Abideen & Sahaba biographies", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
  ],
  "11th-class:islamiat": [
    { number: "Baab 1", title: "Bunyadi Aqaid (Tauheed, Risalat, Malaika, Kutub, Akhirat)", priority: "Very High", focus: "Impact of Tauheed on human life, Khatm-e-Nabuwwat & accountability", expectedQuestions: "3 MCQs, 5 Short, 1 Long" },
    { number: "Baab 2", title: "Islami Tashakhus & Arkan-e-Islam", priority: "Very High", focus: "Namaz, Roza, Zakat, Hajj & Jihad spiritual/social benefits", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Baab 3", title: "Uswa-e-Rasool-e-Akram (SAW)", priority: "Very High", focus: "Rehmat-ul-Lil-Alameen, Sabr o Istiqlal, Afw o Darguzar & Zikr-e-Ilahi", expectedQuestions: "3 MCQs, 5 Short, 1 Long" },
    { number: "Baab 4", title: "Taaruf-e-Quran o Hadees & Selected Ayaat/Ahadith", priority: "Very High", focus: "Makki vs Madni Surahs, Tadween-e-Quran/Hadees & Surah Baqarah/Hujurat translations", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
  ],
  "12th-class:islamiat": [
    { number: "Baab 1", title: "Quran-e-Majeed & Selected Surahs", priority: "Very High", focus: "Tafseer & translation of selected Quranic passages & Ahadith", expectedQuestions: "3 MCQs, 4 Short, 1 Long" },
    { number: "Baab 2", title: "Islami Nizam-e-Hayat (Siyasi, Muashi, Muashrati)", priority: "Very High", focus: "Islamic welfare state, economic justice, Zakat/Ushr & social equality", expectedQuestions: "3 MCQs, 5 Short, 1 Long" },
    { number: "Baab 3", title: "Huqooq-ul-Ibad & Khulafa-e-Rashideen", priority: "Very High", focus: "Rights of parents, women, minorities & governance of Khulafa-e-Rashideen", expectedQuestions: "2 MCQs, 5 Short, 1 Long" },
    { number: "Baab 4", title: "Seerat-e-Tayyaba & Contemporary Challenges", priority: "High", focus: "Misaq-e-Madina, Khutba Hajjat-ul-Wida & Islamic tolerance", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
  ],
  "9th-class:pak-studies": [
    { number: "Ch 1", title: "Ideological Basis of Pakistan", priority: "Very High", focus: "Two-Nation Theory, Allama Iqbal's Allahabad Address & Quaid's sayings", expectedQuestions: "3 MCQs, 5 Short, 1 Long" },
    { number: "Ch 2", title: "Pakistan Movement & Emergence of Pakistan", priority: "Very High", focus: "Lahore Resolution 1940, Cripps Mission, Cabinet Mission & 3rd June Plan", expectedQuestions: "3 MCQs, 5 Short, 1 Long" },
    { number: "Ch 3", title: "Land and Environment", priority: "High", focus: "Geo-strategic importance of Pakistan, glaciers, rivers & climate zones", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 4", title: "Women's Empowerment", priority: "High", focus: "Role of women in Pakistan Movement & constitutional/legal protection", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
  ],
  "10th-class:pak-studies": [
    { number: "Ch 5", title: "History of Pakistan (1971 to Present)", priority: "Very High", focus: "1973 Constitution salient features, Bhutto reforms & nuclear program", expectedQuestions: "3 MCQs, 5 Short, 1 Long" },
    { number: "Ch 6", title: "Pakistan and World Affairs", priority: "Very High", focus: "Foreign policy objectives, Pakistan-China (CPEC), Kashmir issue & OIC/UN", expectedQuestions: "3 MCQs, 5 Short, 1 Long" },
    { number: "Ch 7", title: "Economic Development", priority: "Very High", focus: "Agriculture problems/remedies, energy crisis, major industries & trade", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 8", title: "Population, Society and Culture of Pakistan", priority: "High", focus: "Regional languages, cultural heritage & education/health challenges", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
  ],
  "11th-class:pak-studies": [
    { number: "Ch 1", title: "Genesis of Islamic Republic of Pakistan", priority: "Very High", focus: "Ideology of Pakistan, Sir Syed Ahmad Khan, Two-Nation Theory & 1940 Resolution", expectedQuestions: "3 MCQs, 5 Short, 1 Long" },
    { number: "Ch 2", title: "Initial Problems of Islamic Republic of Pakistan", priority: "Very High", focus: "Radcliffe Award, refugee rehabilitation, Kashmir dispute & Quaid-e-Azam as Governor General", expectedQuestions: "3 MCQs, 5 Short, 1 Long" },
    { number: "Ch 3", title: "Geography of Islamic Republic of Pakistan", priority: "High", focus: "Geo-political importance, mountain ranges, Indus basin & environmental issues", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 4", title: "Steps Towards an Islamic Republic", priority: "Very High", focus: "Objectives Resolution 1949 & Islamic provisions of 1956, 1962, 1973 Constitutions", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
  ],
  "12th-class:pak-studies": [
    { number: "Ch 1", title: "Genesis of Islamic Republic of Pakistan", priority: "Very High", focus: "Ideological basis, Aligarh Movement, Lucknow Pact & 1940 Lahore Resolution", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 2", title: "Initial Problems & Early Consolidation", priority: "Very High", focus: "Unjust Radcliffe boundary, water dispute, administrative issues & Kashmir", expectedQuestions: "2 MCQs, 4 Short, 1 Long" },
    { number: "Ch 4-5", title: "Constitutional Development & Administrative Structure", priority: "Very High", focus: "Objectives Resolution 1949, 1973 Constitution features & Parliament/Judiciary", expectedQuestions: "3 MCQs, 5 Short, 1 Long" },
    { number: "Ch 6-9", title: "Culture, Languages, Economic Planning & Foreign Policy", priority: "Very High", focus: "National integration, agricultural/industrial growth, CPEC & relations with China/Saudi Arabia/OIC", expectedQuestions: "3 MCQs, 5 Short, 1 Long" },
  ],
};

export function buildGuessPaperTitle(
  cls: SeoClassItem,
  subject: GuessPaperSubjectItem
): string {
  // Guaranteed 55–62 chars across all 36 class x subject combinations
  if (subject.name.length <= 9) {
    return `${cls.label} ${subject.name} Guess Paper 2027 Punjab Board | PaperWala`;
  }
  if (subject.name.length <= 12) {
    return `${cls.label} ${subject.name} Guess Paper 2027 BISE | PaperWala`;
  }
  return `${cls.label} ${subject.name} Guess Paper 2027 | PaperWala`;
}

export function buildGuessPaperDescription(
  cls: SeoClassItem,
  subject: GuessPaperSubjectItem,
  marks: GuessPaperMarksBreakdown
): string {
  // Guaranteed 139–152 chars across all 36 class x subject combinations
  return `Get ${cls.label} ${subject.name} Guess Paper 2027 for all 9 Punjab BISE boards & FBISE. High-yield chapters, ${marks.totalMarks}-mark pattern, notes & online paper maker.`;
}

export function getGuessPaperClass(slug: string): SeoClassItem | undefined {
  return GUESS_PAPER_CLASSES.find((c) => c.slug === slug);
}

export function getGuessPaperSubject(slug: string): GuessPaperSubjectItem | undefined {
  return GUESS_PAPER_SUBJECTS.find((s) => s.slug === slug);
}

export function getAllGuessPaperParams(): Array<{ class: string; subject: string }> {
  const params: Array<{ class: string; subject: string }> = [];
  for (const cls of GUESS_PAPER_CLASSES) {
    for (const sub of GUESS_PAPER_SUBJECTS) {
      if (sub.classes.includes(cls.number)) {
        params.push({ class: cls.slug, subject: sub.slug });
      }
    }
  }
  return params;
}

export function getGuessPaperEntry(
  classSlug: string,
  subjectSlug: string
): GuessPaperEntry | null {
  const cls = getGuessPaperClass(classSlug);
  const subject = getGuessPaperSubject(subjectSlug);
  if (!cls || !subject || !subject.classes.includes(cls.number)) {
    return null;
  }

  const marks = getMarksBreakdown(cls.number, subject.slug);
  const key = `${cls.slug}:${subject.slug}`;
  const highYieldChapters = HIGH_YIELD_CHAPTERS[key] || [];

  const links: GuessPaperLinks = {
    canonical: `/guess-papers-2027/${cls.slug}/${subject.slug}`,
    selectQuestions: `/select-questions?class=${cls.number}&subject=${subject.slug}`,
    notes: "/notes",
    modelPapers: "/model-papers-2027",
    pairingScheme: `/pairing-scheme-2027/${cls.slug}`,
    paperGenerator: PAPER_GENERATOR_SUBJECT_SLUGS.has(subject.slug)
      ? `/paper-generator/${cls.slug}/${subject.slug}`
      : null,
  };

  const examTips = [
    `Master the ${marks.mcqMarks}-mark Objective (MCQ) section first using past 5-year Punjab BISE & FBISE board papers and chapter-wise exercise MCQs.`,
    `Prioritize the "Very High" yield chapters listed above for ${marks.longMarks}-mark Long Questions and pairing-scheme combinations.`,
    `Practice timed ${marks.timeAllowed} mock tests in board layout on PaperWala to improve presentation, headings, diagrams, and speed.`,
    `Review chapter-wise solved short questions on PaperWala Notes to secure full marks in the ${marks.shortMarks}-mark Short Questions section.`,
  ];

  const faqs: GuessPaperFaq[] = [
    {
      q: `Is this ${cls.label} ${subject.name} Guess Paper 2027 valid for all 9 Punjab Boards and FBISE?`,
      a: `Yes. The high-yield chapters and expected question patterns cover all 9 Punjab BISE boards (Lahore, Multan, Faisalabad, Rawalpindi, Gujranwala, Sargodha, Bahawalpur, DG Khan, Sahiwal) and align with FBISE Islamabad SLO-based board exam trends.`,
    },
    {
      q: `What is the paper pattern and total marks for ${cls.label} ${subject.name} 2027?`,
      a: `${cls.label} ${subject.name} carries ${marks.totalMarks} total marks (${marks.timeAllowed}): ${marks.mcqMarks} marks Objective MCQs, ${marks.shortMarks} marks Short Questions, and ${marks.longMarks} marks Long Questions.`,
    },
    {
      q: `Can teachers generate a printable ${cls.label} ${subject.name} Guess Paper PDF or Word file?`,
      a: `Yes. Click "Generate Guess Paper Now" to select high-yield chapters on PaperWala and export an A4 PDF or editable Word (.docx) guess paper with your school logo, OMR sheet, and answer key.`,
    },
    {
      q: `${cls.label} ${subject.name} guess paper 2027 Urdu aur English medium dono mein mil sakta hai?`,
      a: `Ji haan, PaperWala par aap ${cls.label} ${subject.name} ka guess paper English, Urdu Nastaliq aur Bilingual (English + Urdu) format mein tayar aur download kar sakte hain.`,
    },
  ];

  return {
    cls,
    subject,
    marks,
    highYieldChapters,
    examTips,
    faqs,
    links,
    title: buildGuessPaperTitle(cls, subject),
    description: buildGuessPaperDescription(cls, subject, marks),
  };
}

export const GUESS_PAPERS_HUB_FAQS: GuessPaperFaq[] = [
  {
    q: "Which classes and boards are covered in PaperWala Guess Papers 2027?",
    a: "PaperWala Guess Papers 2027 cover 9th Class, 10th Class, 11th Class (1st Year), and 12th Class (2nd Year) across all 9 Punjab BISE boards (Lahore, Multan, Faisalabad, Rawalpindi, Gujranwala, Sargodha, Bahawalpur, DG Khan, Sahiwal) and FBISE Islamabad.",
  },
  {
    q: "Which subjects have dedicated 2027 Guess Papers available?",
    a: "All 9 core Pakistani board subjects are included: Physics, Chemistry, Biology, Mathematics, Computer Science, English, Urdu, Islamiat, and Pak Studies.",
  },
  {
    q: "How are PaperWala 2027 Guess Papers prepared?",
    a: "Each subject guess paper highlights high-yield chapters, past 5-year board repetition trends, expected MCQ/Short/Long weightage, and links directly to our Pairing Scheme 2027, Chapter Notes, and Online Paper Generator.",
  },
  {
    q: "Guess Papers 2027 ka printable test paper kaise banayen?",
    a: "Apni class aur subject ka guess paper page kholen, 'Generate Guess Paper Now' par click karen, aur 1 click mein school logo aur answer key ke sath A4 PDF ya Word (.docx) paper download karen.",
  },
];
