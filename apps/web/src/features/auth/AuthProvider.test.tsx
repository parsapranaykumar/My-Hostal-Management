import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from './AuthProvider';
import { OwnerProtectedRoute } from './OwnerProtectedRoute';
import { SignInPage } from '@/pages/SignInPage';
import { SignUpPage } from '@/pages/SignUpPage';

const owner = {
  id: 'owner-1',
  name: 'Asha Owner',
  email: 'asha@example.com',
  role: 'OWNER' as const,
  businessId: 'business-1',
  assignedBranchId: null,
  permissions: [],
};

function apiResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(status >= 400 ? data : { success: true, data }), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function renderRoutes(initialEntry: string) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/sign-up" element={<SignUpPage />} />
          <Route element={<OwnerProtectedRoute />}>
            <Route path="/owner/*" element={<p>Protected owner content</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Owner authentication frontend', () => {
  it('restores a cookie session through /auth/me and allows the protected route after refresh', async () => {
    const fetchMock = vi.fn().mockResolvedValue(apiResponse({ user: owner, csrfToken: 'csrf-value' }));
    vi.stubGlobal('fetch', fetchMock);
    renderRoutes('/owner/settings');

    expect(await screen.findByText('Protected owner content')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching('/auth/me'), expect.objectContaining({ credentials: 'include' }));
  });

  it('sends unauthenticated visitors from protected routes to Sign In', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(apiResponse({ message: 'unauthorized' }, 401)));
    renderRoutes('/owner/settings');
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('posts sign-in credentials with cookie credentials enabled', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(apiResponse({ message: 'not signed in' }, 401))
      .mockResolvedValueOnce(apiResponse({ user: owner, csrfToken: 'csrf-value' }));
    vi.stubGlobal('fetch', fetchMock);
    renderRoutes('/sign-in');
    await screen.findByRole('heading', { name: 'Sign in' });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: owner.email } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Correct horse battery staple!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const loginRequest = fetchMock.mock.calls[1]?.[1] as RequestInit | undefined;
    expect(loginRequest?.credentials).toBe('include');
    expect(JSON.parse(String(loginRequest?.body))).toEqual({ email: owner.email, password: 'Correct horse battery staple!' });
    expect(await screen.findByText('Signed in successfully.')).toBeInTheDocument();
  });

  it('submits owner signup details without sending a self-selected role', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(apiResponse({ message: 'not signed in' }, 401))
      .mockResolvedValueOnce(apiResponse({ userId: 'owner-1', role: 'OWNER' }));
    vi.stubGlobal('fetch', fetchMock);
    renderRoutes('/sign-up');
    await screen.findByRole('heading', { name: 'Create your account' });
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: owner.name } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: owner.email } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Correct horse battery staple!' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'Correct horse battery staple!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create owner account' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const signupRequest = fetchMock.mock.calls[1]?.[1] as RequestInit | undefined;
    expect(JSON.parse(String(signupRequest?.body))).toEqual({ name: owner.name, email: owner.email, password: 'Correct horse battery staple!' });
    expect(await screen.findByText('Owner account created. You can sign in now.')).toBeInTheDocument();
  });
});
