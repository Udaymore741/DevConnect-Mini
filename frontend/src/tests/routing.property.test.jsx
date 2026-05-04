// Feature: devconnect-mini, Property 15: protected routes redirect without token; public routes redirect with token
import { describe, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import * as fc from 'fast-check';
import { AuthContext } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import PublicRoute from '../components/PublicRoute';

/**
 * Validates: Requirements 10.1, 10.2
 */

function renderProtectedRoute(token) {
  return render(
    <AuthContext.Provider value={{ token, user: null, login: () => {}, logout: () => {} }}>
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/protected" element={<div>Protected Content</div>} />
          </Route>
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

function renderPublicRoute(token) {
  return render(
    <AuthContext.Provider value={{ token, user: null, login: () => {}, logout: () => {} }}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<div>Login Page</div>} />
          </Route>
          <Route path="/dashboard" element={<div>Dashboard Page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('P15: Route guard redirects', () => {
  it('ProtectedRoute always redirects to /login when token is absent', () => {
    fc.assert(
      fc.property(
        fc.constant(null),
        (token) => {
          const { unmount } = renderProtectedRoute(token);
          const redirected = screen.queryByText('Login Page') !== null;
          const notRendered = screen.queryByText('Protected Content') === null;
          unmount();
          return redirected && notRendered;
        }
      ),
      { numRuns: 5 }
    );
  });

  it('PublicRoute always redirects to /dashboard when token is present', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 200 }),
        (token) => {
          const { unmount } = renderPublicRoute(token);
          const redirected = screen.queryByText('Dashboard Page') !== null;
          const notRendered = screen.queryByText('Login Page') === null;
          unmount();
          return redirected && notRendered;
        }
      ),
      { numRuns: 5 }
    );
  });
});
