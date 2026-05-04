import { createContext, useContext, useEffect, useState } from 'react';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  // On mount, restore session from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);
      } catch {
        // Corrupted data — clear it
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }, []);

  /**
   * Store user and token in state and localStorage.
   * @param {{ name: string, email: string }} userData
   * @param {string} jwtToken
   */
  function login(userData, jwtToken) {
    const { name, email } = userData;
    const userToStore = { name, email };

    localStorage.setItem('token', jwtToken);
    localStorage.setItem('user', JSON.stringify(userToStore));

    setToken(jwtToken);
    setUser(userToStore);
  }

  /**
   * Clear user and token from state and localStorage.
   */
  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Custom hook to access the auth context.
 * Must be used within an AuthProvider.
 */
export function useAuth() {
  return useContext(AuthContext);
}
