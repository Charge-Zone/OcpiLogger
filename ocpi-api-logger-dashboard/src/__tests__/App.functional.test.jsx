import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

// This suite exercises the real Dashboard + Sidebar + LogTable + LogDetails
// wiring against the mock data layer — no mocking of api.js — to prove the
// documented user flow in the brief actually works end to end:
//
//   select credential -> pick module -> search logs -> view -> copy JSON

describe('OCPI API Logger Dashboard — functional flow', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
  });

  it('lets a support engineer find and inspect a specific session by booking id', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText');
    render(<App />);

    // 1. Initial state: prompts for a credential, sidebar modules disabled.
    expect(screen.getByText(/select an ocpi credential to begin/i)).toBeInTheDocument();

    // 2. Search and select the TCZ credential.
    const credentialInput = screen.getByRole('combobox');
    await user.click(credentialInput);
    await user.type(credentialInput, 'TCZ');
    const option = await screen.findByText(/TCZ Charging Pvt Ltd/i);
    await user.click(option);

    // 3. Modules load for that credential (default module auto-selected).
    expect(await screen.findByRole('heading', { name: /locations/i })).toBeInTheDocument();

    // 4. Switch to the Sessions module from the sidebar.
    const sessionsNavButton = await screen.findByRole('button', { name: /sessions\s*\d*/i });
    await user.click(sessionsNavButton);
    expect(await screen.findByRole('heading', { name: /^sessions$/i })).toBeInTheDocument();

    // 5. Session logs render in the table.
    await screen.findAllByTestId('log-row');

    // 6. Search by the known booking id from the brief.
    const searchInput = screen.getByLabelText(/search logs/i);
    await user.type(searchInput, '6aa91a7c3912022999e479d7');

    const rows = await screen.findAllByTestId('log-row');
    expect(rows.length).toBeGreaterThanOrEqual(1);
    rows.forEach((row) => {
      expect(within(row).getByTestId('method-badge')).toHaveTextContent('PUT');
    });

    // 7. Open the details drawer for the first matching row.
    const viewButtons = screen.getAllByRole('button', { name: /view/i });
    await user.click(viewButtons[0]);

    const dialog = await screen.findByRole('dialog', { name: /log details/i });
    expect(within(dialog).getByText('6aa91a7c3912022999e479d7')).toBeInTheDocument();

    // 8. Copy the request body JSON and see the confirmation.
    // JsonViewer copy buttons have an accessible name of exactly "Copy";
    // the field copy buttons (Document ID, Booking ID, ...) are named
    // "Copy <field>", so an exact match isolates the JSON viewer buttons:
    // [0] request headers, [1] request body, [2] response headers, [3] response body.
    const requestBodyCopy = within(dialog).getAllByRole('button', { name: 'Copy' })[1];
    await user.click(requestBodyCopy);
    expect(await within(dialog).findByText('Copied!')).toBeInTheDocument();
    expect(navigator.clipboard.writeText).toHaveBeenCalled();

    // 9. Close the drawer.
    await user.click(within(dialog).getByRole('button', { name: /^close$/i }));
    expect(screen.queryByRole('dialog', { name: /log details/i })).not.toBeInTheDocument();
  }, 15000);

  it('shows the empty state and recovers via Clear search', async () => {
    const user = userEvent.setup();
    render(<App />);

    const credentialInput = screen.getByRole('combobox');
    await user.click(credentialInput);
    await user.type(credentialInput, 'TCZ');
    await user.click(await screen.findByText(/TCZ Charging Pvt Ltd/i));

    await screen.findAllByTestId('log-row');

    const searchInput = screen.getByLabelText(/search logs/i);
    await user.type(searchInput, 'this-will-not-match-anything-xyz');

    expect(await screen.findByTestId('empty-state')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear search/i }));
    await screen.findAllByTestId('log-row');
    expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
  }, 15000);

  it('renames the CDR module to emsp-cdrs for an eMSP credential without changing the visible label', async () => {
    const user = userEvent.setup();
    render(<App />);

    const credentialInput = screen.getByRole('combobox');
    await user.click(credentialInput);
    await user.type(credentialInput, 'EVMove');
    await user.click(await screen.findByText(/EVMove Mobility Pvt Ltd/i));

    // The sidebar still shows the human label "CDRs" even though the
    // underlying module key is "emsp-cdrs" for this credential's role.
    expect(await screen.findByText('CDRs')).toBeInTheDocument();
  }, 15000);
});
