export const GENERAL_HASHTAGS = [
  "#PaperWala",
  "#PaperWalaWorld",
  "#PunjabSmartSyllabus",
  "#SmartSyllabus2027",
  "#PECTAA",
  "#PunjabBoard",
  "#BISE",
  "#ModelPapers2027",
  "#PairingScheme2027",
  "#PaperGenerator",
  "#OnlinePaperMaker",
  "#TeachersOfPakistan",
  "#MatricExams2027",
  "#InterExams2027",
  "#PakistanEducation",
] as const;

export const CLASS_HASHTAGS = [
  "#9thClass",
  "#10thClass",
  "#11thClass",
  "#12thClass",
  "#MatricPreparation",
  "#FSCPreparation",
] as const;

export const BOARD_HASHTAGS = [
  "#BISELahore",
  "#BISEMultan",
  "#BISEBahawalpur",
  "#BISEFaisalabad",
  "#BISERawalpindi",
  "#BISEGujranwala",
  "#BISESargodha",
  "#BISEDGKhan",
  "#BISESahiwal",
] as const;

export function formatHashtags(tags: readonly string[]): string {
  return tags.join(" ");
}
