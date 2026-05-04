// Feature: devconnect-mini, Property 16: forms with empty required fields show errors and make no API call
import { describe, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as fc from 'fast-check';
import { AuthContext } from '../context/AuthContext';

/**
 * Validates: Requirements 11.1
 */

// Mock the API client so no real HTTP calls are made
vi.mock('../api/client', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
  },
}));

// Mock react-hot-toast to avoid side effects
vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const authValue = {
  token: null,
  user: null,
  login: vi.fn(),
  logout: vi.fn(),
};

function renderWithAuth(ui) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter>
        {ui}
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('P16: Form validation prevents empty-field submissions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('Register form: submitting with all empty fields shows errors and does not call API', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constant(null), // placeholder — we always test empty fields
        async () => {
          const { default: client } = await import('../api/client');
          const { default: Register } = await import('../pages/Register');

          const { unmount } = renderWithAuth(<Register />);

          // Submit the form without filling any fields
          const submitButton = screen.getByRole('button', { name: /create account/i });
          fireEvent.click(submitButton);

          // Inline errors should appear
          await waitFor(() => {
            expect(screen.getByText('Name is required.')).toBeInTheDocument();
            expect(screen.getByText('Email is required.')).toBeInTheDocument();
            expect(screen.getByText('Password is required.')).toBeInTheDocument();
          });

          // API should NOT have been called
          expect(client.post).not.toHaveBeenCalled();

          unmount();
        }
      ),
      { numRuns: 5 }
    );
  });

  it('Login form: submitting with all empty fields shows errors and does not call API', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constant(null),
        async () => {
          const { default: client } = await import('../api/client');
          const { default: Login } = await import('../pages/Login');

          const { unmount } = renderWithAuth(<Login />);

          // Submit the form without filling any fields
          const submitButton = screen.getByRole('button', { name: /sign in/i });
          fireEvent.click(submitButton);

          // Inline errors should appear
          await waitFor(() => {
            expect(screen.getByText('Email is required.')).toBeInTheDocument();
            expect(screen.getByText('Password is required.')).toBeInTheDocument();
          });

          // API should NOT have been called
          expect(client.post).not.toHaveBeenCalled();

          unmount();
        }
      ),
      { numRuns: 5 }
    );
  });
});
