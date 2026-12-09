import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Contact from './Contact';

describe('Contact', () => {
  it('exposes the approved contact details and WebMCP form description', () => {
    render(<Contact />);

    expect(screen.getByRole('link', { name: 'marcelohdjusto@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:marcelohdjusto@gmail.com'
    );
    expect(
      screen.getByRole('form', { name: 'Enviar mensagem para Marcelo Henrique' })
    ).toHaveAttribute('toolname', 'send_contact_message');
    expect(
      screen.getByRole('form', { name: 'Enviar mensagem para Marcelo Henrique' })
    ).toHaveAttribute('tooldescription');
  });

  it('valida os campos obrigatórios antes do envio', () => {
    render(<Contact />);

    const form = screen.getByRole('button', { name: 'Enviar mensagem' }).closest('form');
    expect(form).not.toBeNull();
    if (!form) return;

    fireEvent.submit(form);

    expect(screen.getByRole('status')).toHaveTextContent('Preencha todos os campos antes de enviar.');
  });
});
