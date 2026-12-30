import type { SubmissionStatus } from '../types/api';

const STATUS_META: Record<SubmissionStatus, { label: string; className: string }> = {
  pending: {
    label: 'Pending',
    className: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
  },
  processing: {
    label: 'Processing…',
    className: 'bg-sky-500/15 text-sky-400 border-sky-500/30 animate-pulse',
  },
  completed: {
    label: 'Completed',
    className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  accepted: {
    label: 'Accepted',
    className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  wrong_answer: {
    label: 'Wrong Answer',
    className: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  },
  tle: {
    label: 'Time Limit Exceeded',
    className: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  mle: {
    label: 'Memory Limit Exceeded',
    className: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  runtime_error: {
    label: 'Runtime Error',
    className: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  },
  failed: {
    label: 'Failed',
    className: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  },
};

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}
