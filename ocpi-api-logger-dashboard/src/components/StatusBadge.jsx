import { isSuccessStatus } from '../utils/format';

export default function StatusBadge({ status }) {
  if (status === undefined || status === null) {
    return <span className="badge bg-bg-hover text-ink-muted border border-border">—</span>;
  }

  const numericStatus = Number(status);
  let className = '';

  if (numericStatus >= 200 && numericStatus < 300) {
    className = 'badge bg-success-bg text-success-text border border-success/30';
  } else if (numericStatus >= 300 && numericStatus < 400) {
    className = 'badge bg-[#1E3A5F] text-[#93C5FD] border border-blue-400/30';
  } else if (numericStatus >= 400) {
    className = 'badge bg-error-bg text-error-text border border-error/30';
  } else {
    className = isSuccessStatus(numericStatus)
      ? 'badge bg-success-bg text-success-text border border-success/30'
      : 'badge bg-error-bg text-error-text border border-error/30';
  }

  return (
    <span className={className} data-testid="status-badge">
      {status}
    </span>
  );
}
