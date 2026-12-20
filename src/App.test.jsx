import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('does not request Vercel Analytics from the Hostinger deployment', () => {
    render(<App />);

    expect(
      document.querySelector('script[src="/_vercel/insights/script.js"]')
    ).not.toBeInTheDocument();
  });
});
