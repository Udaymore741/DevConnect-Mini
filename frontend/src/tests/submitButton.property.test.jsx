// Feature: devconnect-mini, Property 17: submit button is disabled during in-flight requests
import { describe, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as fc from 'fast-check';
import { AuthContext } from '../context/AuthContext';

/**
 * Validates: Requirements 11.3
 */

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

describe('P17: Submit button disabled during in-flight requests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('Register form: submit button is disabled while request is pending', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constant(null),
        async () => {
          // Mock client to return a never-resolving promise (simulates in-flight)
          const { default: client } = await import('../api/client');
          client.post = vi.fn(() => new Promise(() => {})); // never resolves

          const { default: Register } = await import('../pages/Register');
          const { unmount } = renderWithAuth(<Register />);

          // Fill in valid form data to pass client-side validation
          fireEvent.change(screen.getByLabelText(/name/i), { target: { name: 'name', value: 'Jane Doe' } });
          fireEvent.change(screen.getByLabelText(/email/i), { target: { name: 'email', value: 'jane@example.com' } });
          fireEvent.change(screen.getByLabelText(/password/i), { target: { name: 'password', value: 'password123' } });

          const submitButton = screen.getByRole('button', { name: /create account/i });
          expect(submitButton).not.toBeDisabled();

          // Submit the form
          fireEvent.click(submitButton);

          // Button should become disabled while request is in-flight
          await waitFor(() => {
            expect(screen.getByRole('button', { name: /loading/i })).toBeDisabled();
          });

          unmount();
        }
      ),
      { numRuns: 5 }
    );
  });

  it('Login form: submit button is disabled while request is pending', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constant(null),
        async () => {
          // Mock client to return a never-resolving promise (simulates in-flight)
          const { default: client } = await import('../api/client');
          client.post = vi.fn(() => new Promise(() => {})); // never resolves

          const { default: Login } = await import('../pages/Login');
          const { unmount } = renderWithAuth(<Login />);

          // Fill in valid form data to pass client-side validation
          fireEvent.change(screen.getByLabelText(/email/i), { target: { name: 'email', value: 'jane@example.com' } });
          fireEvent.change(screen.getByLabelText(/password/i), { target: { name: 'password', value: 'password123' } });

          const submitButton = screen.getByRole('button', { name: /sign in/i });
          expect(submitButton).not.toBeDisabled();

          // Submit the form
          fireEvent.click(submitButton);

          // Button should become disabled while request is in-flight
          await waitFor(() => {
            expect(screen.getByRole('button', { name: /loading/i })).toBeDisabled();
          });

          unmount();
        }
      ),
      { numRuns: 5 }
    );
  });
});
