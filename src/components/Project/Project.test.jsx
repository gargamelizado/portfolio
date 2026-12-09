import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Project from './Project';

describe('Project', () => {
  it('uses a second-level heading for the featured section', () => {
    render(
      <MemoryRouter>
        <Project mode="featured" />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: 'Projetos em destaque', level: 2 })
    ).toBeInTheDocument();
  });

  it('filtra projetos sem recarregar a página', () => {
    render(
      <MemoryRouter>
        <Project />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Projetos principais' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Projetos de estudo' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'HTML/CSS' }));

    expect(screen.getByRole('button', { name: 'HTML/CSS' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Burger Heaven' })).toBeInTheDocument();
  });
});
