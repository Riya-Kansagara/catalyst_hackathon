export type TargetLevel = 'beginner' | 'intermediate' | 'advanced';
export type CourseFormat = 'balanced' | 'project' | 'theoretical' | 'bootcamp';

export interface SyllabusResource {
  title: string;
  type: 'video' | 'article' | 'documentation' | 'book';
  description: string;
}

export interface SyllabusProject {
  title: string;
  description: string;
  deliverables: string[];
}

export interface SyllabusWeek {
  weekNumber: number;
  title: string;
  focus: string;
  learningObjectives: string[];
  topics: string[];
  project: SyllabusProject;
  resources: SyllabusResource[];
  industryAlignment: string;
  
  // Custom user additions/overrides
  quiz?: WeekQuiz;
  lessonPlan?: LessonPlan;
  gradingRubric?: GradingRubric;
}

export interface Syllabus {
  id: string;
  topic: string;
  level: TargetLevel;
  durationWeeks: number;
  weeklyEffort: string;
  format: CourseFormat;
  technologies: string[];
  overview: string;
  targetAudienceText: string;
  industryConnectionText: string;
  weeks: SyllabusWeek[];
  createdAt: string;
}

// Supplementary AI generated components
export interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface WeekQuiz {
  weekNumber: number;
  questions: QuizQuestion[];
}

export interface LessonSection {
  title: string;
  durationMinutes: number;
  talkingPoints: string[];
  activity?: string;
}

export interface LessonPlan {
  weekNumber: number;
  title: string;
  overview: string;
  sections: LessonSection[];
}

export interface RubricCriterion {
  criterion: string;
  excellent: string;
  good: string;
  satisfactory: string;
  poor: string;
}

export interface GradingRubric {
  weekNumber: number;
  projectTitle: string;
  criteria: RubricCriterion[];
}
