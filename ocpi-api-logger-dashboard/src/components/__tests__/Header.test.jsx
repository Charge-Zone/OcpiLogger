import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Header from '../Header';

describe('Header Component', () => {
  it('renders application title and backend status indicator', () => {
    const { rerender } = render(<Header isLive={false} />);
    expect(screen.getByText('OCPI API Logger')).toBeInTheDocument();
    expect(screen.getByText('Backend Offline')).toBeInTheDocument();

    rerender(<Header isLive={true} />);
    expect(screen.getByText('Live API')).toBeInTheDocument();
  });

  it('triggers onRefresh when refresh button is clicked', async () => {
    const user = userEvent.setup();
    const handleRefresh = vi.fn();

    render(<Header onRefresh={handleRefresh} refreshing={false} />);
    const refreshBtn = screen.getByRole('button', { name: /refresh/i });
    await user.click(refreshBtn);

    expect(handleRefresh).toHaveBeenCalledTimes(1);
  });
});
