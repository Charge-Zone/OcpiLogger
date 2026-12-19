import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LogDetails from '../LogDetails';

const successLog = {
  id: '7d3f9a2b1c4e5f6a7b8c9d01',
  module: 'sessions',
  ocpiCredential: '633c3845861469a0a9c54b8e',
  booking: '6aa91a7c3912022999e479d7',
  charger: 'IN*TCZ*E123456',
  request: {
    method: 'PUT',
    url: 'https://ocpi.example.in/ocpi/2.2/sessions/IN/TCZ/6aa91a7c3912022999e479d7',
    headers: { Authorization: 'Token abc' },
    data: { kwh: 43.41 },
  },
  response: {
    status: 200,
    headers: {},
    data: { status_code: 1000, status_message: 'Success' },
  },
  createdAt: '2026-09-14T09:42:03.221Z',
  updatedAt: '2026-09-14T09:42:04.108Z',
};

const errorLog = {
  ...successLog,
  id: 'err-log-01',
  response: {
    status: 500,
    headers: {},
    data: { message: 'getaddrinfo ENOTFOUND example.amazonaws.com', code: 'ENOTFOUND' },
  },
};

describe('LogDetails', () => {
  it('renders nothing when there is no log', () => {
    const { container } = render(<LogDetails log={null} onClose={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the document id, booking id, and charger id', () => {
    render(<LogDetails log={successLog} onClose={vi.fn()} />);
    expect(screen.getByText(successLog.id)).toBeInTheDocument();
    expect(screen.getByText(successLog.booking)).toBeInTheDocument();
    expect(screen.getByText(successLog.charger)).toBeInTheDocument();
  });

  it('shows the full request URL, not truncated', () => {
    render(<LogDetails log={successLog} onClose={vi.fn()} />);
    expect(screen.getByText(successLog.request.url)).toBeInTheDocument();
  });

  it('surfaces an error banner for failed responses', () => {
    render(<LogDetails log={errorLog} onClose={vi.fn()} />);
    // The error message also appears inside the raw JSON viewer for the
    // response body, so assert on the dedicated banner specifically.
    const banner = screen.getByTestId('error-banner');
    expect(within(banner).getByText(/ENOTFOUND/)).toBeInTheDocument();
  });

  it('does not render an error banner for successful responses', () => {
    render(<LogDetails log={successLog} onClose={vi.fn()} />);
    expect(screen.queryByText(/ENOTFOUND/)).not.toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<LogDetails log={successLog} onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: /^close$/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when the backdrop is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<LogDetails log={successLog} onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: /close details/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when the Escape key is pressed', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<LogDetails log={successLog} onClose={onClose} />);

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders Copy cURL button and copies command to clipboard', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<LogDetails log={successLog} onClose={vi.fn()} />);

    const copyCurlBtn = screen.getByRole('button', { name: /^copy curl$/i });
    expect(copyCurlBtn).toBeInTheDocument();

    await user.click(copyCurlBtn);
    expect(writeText).toHaveBeenCalledTimes(1);
    const copiedCommand = writeText.mock.calls[0][0];
    expect(copiedCommand).toContain('curl --request PUT');
    expect(copiedCommand).toContain('--url \'https://ocpi.example.in/ocpi/2.2/sessions/IN/TCZ/6aa91a7c3912022999e479d7\'');
    expect(copiedCommand).toContain('Token <REDACTED_TOKEN>');
    expect(await screen.findByText('Copied!')).toBeInTheDocument();
  });

  it('toggles the cURL preview panel and can close it', async () => {
    const user = userEvent.setup();
    render(<LogDetails log={successLog} onClose={vi.fn()} />);

    expect(screen.queryByTestId('curl-preview-box')).not.toBeInTheDocument();

    const previewBtn = screen.getByRole('button', { name: /preview curl/i });
    await user.click(previewBtn);

    const previewBox = await screen.findByTestId('curl-preview-box');
    expect(previewBox).toBeInTheDocument();
    expect(within(previewBox).getByText(/cURL Command Preview/i)).toBeInTheDocument();
    expect(within(previewBox).getByText(/Tokens Redacted/i)).toBeInTheDocument();

    const closePreviewBtn = screen.getByRole('button', { name: /close preview/i });
    await user.click(closePreviewBtn);

    expect(screen.queryByTestId('curl-preview-box')).not.toBeInTheDocument();
  });
});
