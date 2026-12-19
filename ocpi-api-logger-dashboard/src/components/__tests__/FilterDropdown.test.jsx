import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FilterDropdown from '../FilterDropdown';

describe('FilterDropdown Component', () => {
  const options = [
    { value: 'all', label: 'All Methods' },
    { value: 'GET', label: 'GET' },
    { value: 'POST', label: 'POST' },
    { value: 'PUT', label: 'PUT' },
  ];

  it('renders trigger with selected value', () => {
    render(
      <FilterDropdown
        value="all"
        options={options}
        onChange={() => {}}
        ariaLabel="Filter by HTTP method"
      />
    );

    expect(screen.getByRole('button', { name: /all methods/i })).toBeInTheDocument();
  });

  it('opens options list when clicked and selects an option', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <FilterDropdown
        value="all"
        options={options}
        onChange={handleChange}
        ariaLabel="Filter by HTTP method"
      />
    );

    const trigger = screen.getByRole('button', { name: /all methods/i });
    await user.click(trigger);

    const listbox = screen.getByRole('listbox');
    expect(listbox).toBeInTheDocument();

    const postOption = within(listbox).getByRole('option', { name: /^post$/i });
    await user.click(postOption);

    expect(handleChange).toHaveBeenCalledWith('POST');
  });

  it('closes dropdown when clicking outside', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <div data-testid="outside">Outside Element</div>
        <FilterDropdown
          value="all"
          options={options}
          onChange={() => {}}
          ariaLabel="Filter by HTTP method"
        />
      </div>
    );

    const trigger = screen.getByRole('button', { name: /all methods/i });
    await user.click(trigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.click(screen.getByTestId('outside'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
