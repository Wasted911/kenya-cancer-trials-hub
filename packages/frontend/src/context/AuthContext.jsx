import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for saved mock user in localStorage on mount
    const savedUser = localStorage.getItem('kcth_mock_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Failed to parse saved user', e);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    // Mock successful login
    const mockUser = {
      id: 'usr_123',
      name: 'Dr. Sarah Connor',
      email,
      role: 'Lead Investigator',
      facility: 'Kenyatta National Hospital',
      avatarUrl: null // Could add a mock URL here
    };
    
    setUser(mockUser);
    localStorage.setItem('kcth_mock_user', JSON.stringify(mockUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('kcth_mock_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
