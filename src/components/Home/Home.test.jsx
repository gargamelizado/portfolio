import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Home from './Home';

describe('Home', () => {
  it('renders one main heading and links to the trust pages', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('link', { name: 'Sobre' })).toHaveAttribute('href', '/about');
    expect(footer.getByRole('link', { name: 'Contato' })).toHaveAttribute('href', '/contact');
    expect(footer.getByRole('link', { name: 'Termos de uso' })).toHaveAttribute('href', '/terms');
  });
});
