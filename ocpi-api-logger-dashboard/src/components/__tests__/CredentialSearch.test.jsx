import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CredentialSearch from '../CredentialSearch';

const credentials = [
  { id: '633c3845861469a0a9c54b8e', partyId: 'TCZ', name: 'TCZ Charging Pvt Ltd', role: 'CPO', status: 'active' },
  { id: '64a1f2b3c4d5e6f7a8b9c0d1', partyId: 'VLT', name: 'VoltEdge Infra Pvt Ltd', role: 'CPO', status: 'active' },
];

describe('CredentialSearch', () => {
  it('opens the option list on focus and shows all credentials', async () => {
    const user = userEvent.setup();
    render(<CredentialSearch credentials={credentials} selectedId={null} onSelect={vi.fn()} />);

    await user.click(screen.getByRole('combobox'));
    expect(screen.getByText(/TCZ Charging Pvt Ltd/)).toBeInTheDocument();
    expect(screen.getByText(/VoltEdge Infra Pvt Ltd/)).toBeInTheDocument();
  });

  it('filters options as the user types', async () => {
    const user = userEvent.setup();
    render(<CredentialSearch credentials={credentials} selectedId={null} onSelect={vi.fn()} />);

    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'Volt');

    expect(screen.queryByText(/TCZ Charging Pvt Ltd/)).not.toBeInTheDocument();
    expect(screen.getByText(/VoltEdge Infra Pvt Ltd/)).toBeInTheDocument();
  });

  it('calls onSelect with the credential id when an option is chosen', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<CredentialSearch credentials={credentials} selectedId={null} onSelect={onSelect} />);

    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByText(/TCZ Charging Pvt Ltd/));

    expect(onSelect).toHaveBeenCalledWith('633c3845861469a0a9c54b8e');
  });

  it('shows a "no matching credentials" message for an unmatched query', async () => {
    const user = userEvent.setup();
    render(<CredentialSearch credentials={credentials} selectedId={null} onSelect={vi.fn()} />);

    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'zzz-no-match');

    expect(screen.getByText(/no matching credentials/i)).toBeInTheDocument();
  });
});
