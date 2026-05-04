// Feature: devconnect-mini, Property 6: after login/register JWT is in localStorage; after logout JWT is absent
import { describe, it, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import * as fc from 'fast-check';
import { AuthProvider, useAuth } from '../context/AuthContext';

/**
 * Validates: Requirements 3.1, 3.2, 3.3
 */

afterEach(() => {
  localStorage.clear();
});

describe('P6: JWT localStorage persistence', () => {
  it('stores token in localStorage after login and removes it after logout', () => {
    fc.assert(
      fc.property(
        fc.record({
          name: fc.string({ minLength: 1, maxLength: 50 }),
          email: fc.emailAddress(),
        }),
        fc.string({ minLength: 1, maxLength: 200 }),
        (userData, token) => {
          const { result } = renderHook(() => useAuth(), {
            wrapper: AuthProvider,
          });

          // Call login and verify token is stored
          act(() => {
            result.current.login(userData, token);
          });

          if (localStorage.getItem('token') !== token) return false;

          // Call logout and verify token is removed
          act(() => {
            result.current.logout();
          });

          if (localStorage.getItem('token') !== null) return false;

          // Clean up for next iteration
          localStorage.clear();
          return true;
        }
      ),
      { numRuns: 10 }
    );
  });
});
