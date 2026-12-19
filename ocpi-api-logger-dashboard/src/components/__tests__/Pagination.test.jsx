import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Pagination from '../Pagination';

describe('Pagination Component', () => {
  it('renders correct range and total count for page 1 of 6017 records', () => {
    render(
      <Pagination
        page={1}
        limit={25}
        total={6017}
        totalPages={241}
        onPageChange={() => {}}
      />
    );

    expect(screen.getByText(/Showing 1-25 of 6017/i)).toBeInTheDocument();
    
    // Page 1 is active (red background)
    const page1Btn = screen.getByRole('button', { name: 'Page 1' });
    expect(page1Btn).toHaveClass('bg-[#FF1E2D]');
    expect(page1Btn).toHaveAttribute('aria-current', 'page');

    // Page 2 and Page 241 are present
    expect(screen.getByRole('button', { name: 'Page 2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 241' })).toBeInTheDocument();
    expect(screen.getByText('..')).toBeInTheDocument();

    // Previous button is disabled on page 1
    const prevBtn = screen.getByRole('button', { name: /previous page/i });
    expect(prevBtn).toBeDisabled();

    // Next button is enabled
    const nextBtn = screen.getByRole('button', { name: /next page/i });
    expect(nextBtn).toBeEnabled();
  });

  it('navigates when clicking page buttons or arrows', async () => {
    const user = userEvent.setup();
    const handlePageChange = vi.fn();

    render(
      <Pagination
        page={1}
        limit={25}
        total={6017}
        totalPages={241}
        onPageChange={handlePageChange}
      />
    );

    // Click next page
    const nextBtn = screen.getByRole('button', { name: /next page/i });
    await user.click(nextBtn);
    expect(handlePageChange).toHaveBeenCalledWith(2);

    // Click page 2 button directly
    const page2Btn = screen.getByRole('button', { name: 'Page 2' });
    await user.click(page2Btn);
    expect(handlePageChange).toHaveBeenCalledWith(2);
  });

  it('renders middle page range with two ellipses', () => {
    render(
      <Pagination
        page={50}
        limit={25}
        total={6017}
        totalPages={241}
        onPageChange={() => {}}
      />
    );

    expect(screen.getByText(/Showing 1226-1250 of 6017/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 50' })).toHaveClass('bg-[#FF1E2D]');
    const ellipses = screen.getAllByText('..');
    expect(ellipses.length).toBe(2);
  });
});
