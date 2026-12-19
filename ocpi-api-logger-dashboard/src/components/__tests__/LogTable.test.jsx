import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LogTable from '../LogTable';

const logs = [
  {
    id: 'log-1',
    request: { method: 'PUT', url: 'https://ocpi.example.in/ocpi/2.2/sessions/IN/TCZ/abc123' },
    response: { status: 200 },
    createdAt: '2026-09-14T09:42:03.221Z',
  },
  {
    id: 'log-2',
    request: { method: 'POST', url: 'https://ocpi.example.in/ocpi/2.2/cdrs' },
    response: { status: 500 },
    createdAt: '2026-09-14T09:51:11.777Z',
  },
];

describe('LogTable', () => {
  it('renders one row per log', () => {
    render(<LogTable logs={logs} onView={vi.fn()} />);
    expect(screen.getAllByTestId('log-row')).toHaveLength(2);
  });

  it('renders method and status badges per row', () => {
    render(<LogTable logs={logs} onView={vi.fn()} />);
    expect(screen.getByText('PUT')).toBeInTheDocument();
    expect(screen.getByText('POST')).toBeInTheDocument();
    expect(screen.getByText('200')).toBeInTheDocument();
    expect(screen.getByText('500')).toBeInTheDocument();
  });

  it('calls onView with the full log object when View is clicked', async () => {
    const onView = vi.fn();
    const user = userEvent.setup();
    render(<LogTable logs={logs} onView={onView} />);

    const viewButtons = screen.getAllByRole('button', { name: /view/i });
    await user.click(viewButtons[0]);

    expect(onView).toHaveBeenCalledWith(logs[0]);
  });

  it('renders STATUS and STATUS MESSAGE headers and messages per row', () => {
    render(<LogTable logs={logs} onView={vi.fn()} />);
    expect(screen.getByText('STATUS MESSAGE')).toBeInTheDocument();
    expect(screen.getByText('OK')).toBeInTheDocument();
    expect(screen.getByText('Internal Server Error')).toBeInTheDocument();
  });

  it('renders an empty table body when there are no logs', () => {
    render(<LogTable logs={[]} onView={vi.fn()} />);
    expect(screen.queryAllByTestId('log-row')).toHaveLength(0);
  });
});
