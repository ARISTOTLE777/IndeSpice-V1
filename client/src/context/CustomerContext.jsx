import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { verifyCustomerToken } from '../services/api.js';

const CustomerContext = createContext();

const TOKEN_KEY = 'indespice_token';
const CUSTOMER_KEY = 'indespice_customer';

function loadFromStorage() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const customer = JSON.parse(localStorage.getItem(CUSTOMER_KEY) || 'null');
    return { token, customer };
  } catch {
    return { token: null, customer: null };
  }
}

export function CustomerProvider({ children }) {
  const stored = loadFromStorage();
  const [token, setToken] = useState(stored.token);
  const [customer, setCustomer] = useState(stored.customer);
  const [loading, setLoading] = useState(!!stored.token);

  // Verify token on mount
  useEffect(() => {
    if (token) {
      verifyCustomerToken(token)
        .then((data) => {
          setCustomer(data.customer);
          localStorage.setItem(CUSTOMER_KEY, JSON.stringify(data.customer));
        })
        .catch(() => {
          // Token is invalid — clear everything
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const saveSession = useCallback((newToken, newCustomer) => {
    setToken(newToken);
    setCustomer(newCustomer);
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(newCustomer));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setCustomer(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CUSTOMER_KEY);
  }, []);

  const value = useMemo(
    () => ({
      token,
      customer,
      isLoggedIn: !!token && !!customer,
      loading,
      saveSession,
      logout,
    }),
    [token, customer, loading, saveSession, logout]
  );

  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>;
}

export function useCustomer() {
  const ctx = useContext(CustomerContext);
  if (!ctx) throw new Error('useCustomer must be used inside CustomerProvider');
  return ctx;
}
