import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ModuleList from '../ModuleList';

const modules = [
  { key: 'locations', label: 'Locations', icon: 'MapPin', count: 24 },
  { key: 'sessions', label: 'Sessions', icon: 'Zap', count: 18 },
];

describe('ModuleList', () => {
  it('shows a disabled placeholder when no credential is selected', () => {
    render(<ModuleList modules={[]} selectedKey={null} onSelect={vi.fn()} disabled />);
    expect(screen.getByTestId('module-list-disabled')).toBeInTheDocument();
  });

  it('renders each module with its label', () => {
    render(<ModuleList modules={modules} selectedKey="locations" onSelect={vi.fn()} />);
    expect(screen.getByText('Locations')).toBeInTheDocument();
    expect(screen.getByText('Sessions')).toBeInTheDocument();
  });

  it('marks the selected module as active', () => {
    render(<ModuleList modules={modules} selectedKey="sessions" onSelect={vi.fn()} />);
    const sessionsButton = screen.getByText('Sessions').closest('button');
    expect(sessionsButton).toHaveAttribute('aria-current', 'true');
  });

  it('calls onSelect with the module key when clicked', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<ModuleList modules={modules} selectedKey="locations" onSelect={onSelect} />);

    await user.click(screen.getByText('Sessions'));
    expect(onSelect).toHaveBeenCalledWith('sessions');
  });
});
