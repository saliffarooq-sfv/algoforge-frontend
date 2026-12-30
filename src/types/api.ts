export type Difficulty = 'easy' | 'medium' | 'hard';

export type SupportedLanguage = 'java' | 'python' | 'cpp' | 'javascript';

export type SubmissionStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'tle'
  | 'mle'
  | 'runtime_error'
  | 'wrong_answer'
  | 'accepted';

export interface TestCase {
  _id?: string;
  input: string;
  output: string;
}

export interface Problem {
  _id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  testCases: TestCase[];
  editorial?: string;
}

export interface CreateProblemInput {
  title: string;
  description: string;
  difficulty: Difficulty;
  testCases: TestCase[];
  editorial?: string;
}

export interface UpdateProblemInput extends Partial<CreateProblemInput> {}

export interface Submission {
  _id: string;
  userId: string;
  problemId: string;
  code: string;
  language: SupportedLanguage;
  status: SubmissionStatus;
  output?: string;
  runtimeMs?: number;
  createdAt?: string;
}

export interface CreateSubmissionInput {
  userId: string;
  problemId: string;
  code: string;
  language: SupportedLanguage;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  error: Record<string, unknown>;
  data: T;
}
