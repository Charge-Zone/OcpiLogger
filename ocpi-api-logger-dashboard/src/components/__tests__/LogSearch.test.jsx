import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LogSearch from '../LogSearch';

const defaultFilters = { query: '', method: 'all', status: 'all', date: 'all' };

describe('LogSearch', () => {
  it('renders the search input with the expected placeholder', () => {
    render(<LogSearch filters={defaultFilters} onChange={vi.fn()} />);
    expect(
      screen.getByPlaceholderText(/Search by Booking ID, Session ID, Location ID/i)
    ).toBeInTheDocument();
  });

  it('calls onChange with the updated query as the user types', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<LogSearch filters={defaultFilters} onChange={onChange} />);

    await user.type(screen.getByLabelText(/search logs/i), 'a');
    expect(onChange).toHaveBeenCalledWith({ ...defaultFilters, query: 'a' });
  });

  it('calls onChange when the method filter changes', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<LogSearch filters={defaultFilters} onChange={onChange} />);

    await user.selectOptions(screen.getByLabelText(/filter by http method/i), 'POST');
    expect(onChange).toHaveBeenCalledWith({ ...defaultFilters, method: 'POST' });
  });

  it('shows a Clear button only when a filter is active, and resets on click', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const activeFilters = { ...defaultFilters, query: 'booking-123' };

    render(<LogSearch filters={activeFilters} onChange={onChange} />);
    const clearButton = screen.getByRole('button', { name: /clear/i });
    expect(clearButton).toBeInTheDocument();

    await user.click(clearButton);
    expect(onChange).toHaveBeenCalledWith(defaultFilters);
  });

  it('hides the Clear button when no filters are active', () => {
    render(<LogSearch filters={defaultFilters} onChange={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument();
  });
});
