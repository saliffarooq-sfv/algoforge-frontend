import type {
  ApiResponse,
  CreateProblemInput,
  Problem,
  UpdateProblemInput,
} from '../types/api';
import { delay, PROBLEM_API_URL, USE_MOCK } from './client';
import { INITIAL_MOCK_PROBLEMS } from './mockData';

const STORAGE_KEY = 'algoforge_mock_problems';

function loadMockProblems(): Problem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Problem[];
  } catch {
    // fallback to seed
  }
  return [...INITIAL_MOCK_PROBLEMS];
}

function saveMockProblems(problems: Problem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(problems));
  } catch {
    // ignore
  }
}

export async function getProblems(): Promise<Problem[]> {
  if (USE_MOCK) {
    await delay(180);
    return loadMockProblems();
  }
  const res = await fetch(PROBLEM_API_URL);
  if (!res.ok) throw new Error('Failed to fetch problems');
  const json = (await res.json()) as ApiResponse<Problem[]>;
  return json.data;
}

export async function getProblemById(id: string): Promise<Problem> {
  if (USE_MOCK) {
    await delay(150);
    const found = loadMockProblems().find((p) => p._id === id);
    if (!found) throw new Error('Problem not found');
    return found;
  }
  const res = await fetch(`${PROBLEM_API_URL}/${id}`);
  if (!res.ok) throw new Error('Failed to fetch problem');
  const json = (await res.json()) as ApiResponse<Problem>;
  return json.data;
}

export async function createProblem(input: CreateProblemInput): Promise<Problem> {
  if (USE_MOCK) {
    await delay(200);
    const problems = loadMockProblems();
    const created: Problem = {
      ...input,
      _id: `prob-${Date.now()}`,
    };
    saveMockProblems([created, ...problems]);
    return created;
  }
  const res = await fetch(PROBLEM_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('Failed to create problem');
  const json = (await res.json()) as ApiResponse<Problem>;
  return json.data;
}

export async function updateProblem(
  id: string,
  input: UpdateProblemInput
): Promise<Problem> {
  if (USE_MOCK) {
    await delay(200);
    const problems = loadMockProblems();
    const idx = problems.findIndex((p) => p._id === id);
    if (idx === -1) throw new Error('Problem not found');
    const updated: Problem = { ...problems[idx], ...input };
    problems[idx] = updated;
    saveMockProblems(problems);
    return updated;
  }
  const res = await fetch(`${PROBLEM_API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('Failed to update problem');
  const json = (await res.json()) as ApiResponse<Problem>;
  return json.data;
}

export async function deleteProblem(id: string): Promise<void> {
  if (USE_MOCK) {
    await delay(180);
    const problems = loadMockProblems().filter((p) => p._id !== id);
    saveMockProblems(problems);
    return;
  }
  const res = await fetch(`${PROBLEM_API_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete problem');
}
