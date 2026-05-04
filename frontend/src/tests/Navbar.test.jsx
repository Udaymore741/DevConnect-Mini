import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';

function renderNavbar(authValue) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('Navbar', () => {
  it('shows Logout button when user is authenticated', () => {
    renderNavbar({ token: 'valid-token', user: { name: 'Jane', email: 'jane@example.com' }, login: () => {}, logout: vi.fn() });
    expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /login/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /register/i })).not.toBeInTheDocument();
  });

  it('hides Logout button and shows Login/Register links when not authenticated', () => {
    renderNavbar({ token: null, user: null, login: () => {}, logout: vi.fn() });
    expect(screen.queryByRole('button', { name: /logout/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /login/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /register/i })).toBeInTheDocument();
  });

  it('calls logout when Logout button is clicked', () => {
    const mockLogout = vi.fn();
    renderNavbar({ token: 'valid-token', user: { name: 'Jane', email: 'jane@example.com' }, login: () => {}, logout: mockLogout });
    fireEvent.click(screen.getByRole('button', { name: /logout/i }));
    expect(mockLogout).toHaveBeenCalledOnce();
  });
});
