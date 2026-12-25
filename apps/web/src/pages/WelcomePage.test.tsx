import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WelcomePage } from './WelcomePage';

describe('WelcomePage', () => {
  it('renders the scaffold shell', () => {
    render(<WelcomePage />);
    expect(screen.getByRole('heading', { name: 'My Hostel Management' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Scaffold ready' })).toBeInTheDocument();
  });
});
