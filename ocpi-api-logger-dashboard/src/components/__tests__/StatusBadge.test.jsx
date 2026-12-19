import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatusBadge from '../StatusBadge';

describe('StatusBadge', () => {
  it('renders a success style for 2xx statuses', () => {
    render(<StatusBadge status={200} />);
    const badge = screen.getByTestId('status-badge');
    expect(badge).toHaveTextContent('200');
    expect(badge.className).toContain('success');
  });

  it('renders an error style for 4xx/5xx statuses', () => {
    render(<StatusBadge status={500} />);
    const badge = screen.getByTestId('status-badge');
    expect(badge).toHaveTextContent('500');
    expect(badge.className).toContain('error');
  });

  it('renders a placeholder when status is missing', () => {
    render(<StatusBadge status={undefined} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});
