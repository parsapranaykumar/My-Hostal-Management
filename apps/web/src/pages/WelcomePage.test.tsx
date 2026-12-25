import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { WelcomePage } from './WelcomePage';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('WelcomePage', () => {
  it('routes the Home Page login and owner signup actions to their existing pages', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null as never);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'unauthorized' }), { status: 401 })));
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/sign-in" element={<h1>Sign In Page</h1>} />
            <Route path="/sign-up" element={<h1>Sign Up Page</h1>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    );

    fireEvent.click(screen.getAllByRole('button', { name: 'Login' })[0]!);
    expect(await screen.findByRole('heading', { name: 'Sign In Page' })).toBeInTheDocument();
  });

  it('routes Get Started to the existing Sign Up page', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null as never);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'unauthorized' }), { status: 401 })));
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/sign-in" element={<h1>Sign In Page</h1>} />
            <Route path="/sign-up" element={<h1>Sign Up Page</h1>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Get Started' }));
    expect(await screen.findByRole('heading', { name: 'Sign Up Page' })).toBeInTheDocument();
  });
});
