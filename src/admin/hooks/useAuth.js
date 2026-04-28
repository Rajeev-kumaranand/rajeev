import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * Returns { token, admin, login, logout } from AuthContext.
 * Must be used inside <AuthProvider>.
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
