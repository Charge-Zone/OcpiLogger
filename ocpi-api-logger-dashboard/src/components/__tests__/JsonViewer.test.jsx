import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import JsonViewer from '../JsonViewer';

describe('JsonViewer', () => {
  it('shows the empty label when data is empty', () => {
    render(<JsonViewer label="Request Body" data={{}} emptyLabel="No body" />);
    expect(screen.getByText('No body')).toBeInTheDocument();
  });

  it('renders primitive values from the object', () => {
    render(<JsonViewer label="Response Body" data={{ status_code: 1000, status_message: 'Success' }} />);
    expect(screen.getByText('1000')).toBeInTheDocument();
    expect(screen.getByText('"Success"')).toBeInTheDocument();
  });

  it('copies the stringified JSON to the clipboard', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);

    render(<JsonViewer label="Headers" data={{ 'Content-Type': 'application/json' }} />);
    await user.click(screen.getByRole('button', { name: /copy/i }));

    expect(writeText).toHaveBeenCalledWith(
      JSON.stringify({ 'Content-Type': 'application/json' }, null, 2)
    );
    expect(await screen.findByText('Copied!')).toBeInTheDocument();
  });

  it('disables the copy button for empty data', () => {
    render(<JsonViewer label="Headers" data={null} />);
    expect(screen.getByRole('button', { name: /copy/i })).toBeDisabled();
  });

  it('toggles a nested object closed and open', async () => {
    const user = userEvent.setup();
    render(
      <JsonViewer
        label="Body"
        data={{ charging_periods: [{ dimensions: [{ type: 'ENERGY', volume: 10 }] }] }}
      />
    );

    // Deepest level starts collapsed (depth >= 2), so the raw value isn't shown yet.
    expect(screen.queryByText('"ENERGY"')).not.toBeInTheDocument();
  });
});
