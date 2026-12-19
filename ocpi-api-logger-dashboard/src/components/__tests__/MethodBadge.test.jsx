import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MethodBadge from '../MethodBadge';

describe('MethodBadge', () => {
  it.each(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])('renders the %s method', (method) => {
    render(<MethodBadge method={method} />);
    expect(screen.getByTestId('method-badge')).toHaveTextContent(method);
  });

  it('falls back to an em dash for an unknown method', () => {
    render(<MethodBadge method={undefined} />);
    expect(screen.getByTestId('method-badge')).toHaveTextContent('—');
  });
});
