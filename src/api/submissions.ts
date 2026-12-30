import type {
  ApiResponse,
  CreateSubmissionInput,
  Submission,
  SubmissionStatus,
} from '../types/api';
import { delay, SUBMISSION_API_URL, USE_MOCK } from './client';
import { INITIAL_MOCK_SUBMISSIONS } from './mockData';

const STORAGE_KEY = 'algoforge_mock_submissions';

function loadMockSubmissions(): Submission[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Submission[];
  } catch {
    // fallback to seed
  }
  return [...INITIAL_MOCK_SUBMISSIONS];
}

function saveMockSubmissions(list: Submission[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function getSubmissionsByProblem(problemId: string): Promise<Submission[]> {
  if (USE_MOCK) {
    await delay(120);
    return loadMockSubmissions().filter((s) => s.problemId === problemId);
  }
  const res = await fetch(`${SUBMISSION_API_URL}?problemId=${encodeURIComponent(problemId)}`);
  if (!res.ok) return [];
  const json = (await res.json()) as ApiResponse<Submission[]>;
  return json.data;
}

export async function createSubmission(input: CreateSubmissionInput): Promise<Submission> {
  if (USE_MOCK) {
    await delay(250);
    const created: Submission = {
      ...input,
      _id: `sub-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    saveMockSubmissions([created, ...loadMockSubmissions()]);
    return created;
  }
  const res = await fetch(SUBMISSION_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('Failed to submit solution');
  const json = (await res.json()) as ApiResponse<{ submission: Submission }>;
  return json.data.submission;
}

export async function getSubmissionById(id: string): Promise<Submission | null> {
  if (USE_MOCK) {
    await delay(100);
    return loadMockSubmissions().find((s) => s._id === id) ?? null;
  }
  const res = await fetch(`${SUBMISSION_API_URL}/${encodeURIComponent(id)}`);
  if (!res.ok) return null;
  const json = (await res.json()) as ApiResponse<Submission>;
  return json.data;
}

export async function updateMockSubmissionStatus(
  id: string,
  status: SubmissionStatus,
  output?: string,
  runtimeMs?: number
): Promise<Submission | null> {
  if (!USE_MOCK) return null;
  const list = loadMockSubmissions();
  const idx = list.findIndex((s) => s._id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], status, output, runtimeMs };
  saveMockSubmissions(list);
  return list[idx];
}
