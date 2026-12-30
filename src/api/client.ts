export const USE_MOCK = (import.meta.env.VITE_USE_MOCK ?? 'true') !== 'false';

export const PROBLEM_API_URL =
  import.meta.env.VITE_PROBLEM_API_URL || '/api/v1/problems';

export const SUBMISSION_API_URL =
  import.meta.env.VITE_SUBMISSION_API_URL || '/api/v1/submission';

export async function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
