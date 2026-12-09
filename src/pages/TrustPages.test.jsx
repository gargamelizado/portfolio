import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AboutPage, ContactPage, TermsPage } from './TrustPages';

describe('trust pages', () => {
  it('renders the about page with one page heading', () => {
    render(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Sobre Marcelo Henrique', level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Sou Marcelo Henrique/)).toBeInTheDocument();
  });

  it('renders the contact page with the contact form', () => {
    render(
      <MemoryRouter>
        <ContactPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Contato', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('form', { name: 'Enviar mensagem para Marcelo Henrique' })).toBeInTheDocument();
  });

  it('renders the approved terms of use', () => {
    render(
      <MemoryRouter>
        <TermsPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Termos de uso', level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/uso pessoal e acadêmico/)).toBeInTheDocument();
  });
});
