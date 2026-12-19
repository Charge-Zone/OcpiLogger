import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EmptyState from '../EmptyState';

describe('EmptyState', () => {
  it('shows the no-logs message', () => {
    render(<EmptyState />);
    expect(screen.getByText('No logs found')).toBeInTheDocument();
    expect(
      screen.getByText(/Try searching with another Booking ID/i)
    ).toBeInTheDocument();
  });

  it('calls onClear when the clear button is clicked', async () => {
    const onClear = vi.fn();
    const user = userEvent.setup();
    render(<EmptyState onClear={onClear} />);

    await user.click(screen.getByRole('button', { name: /clear search/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('does not render a clear button when onClear is not provided', () => {
    render(<EmptyState />);
    expect(screen.queryByRole('button', { name: /clear search/i })).not.toBeInTheDocument();
  });
});
