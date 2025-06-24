import { useState, useEffect, createContext, useContext } from "react";

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  isAdmin?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

// Export the context to be used in App.tsx
export const AuthContext = createContext<AuthContextType | null>(null);

export function useSimpleAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useSimpleAuth must be used within an AuthProvider');
  }
  return context;
}

// Hook that provides auth state - to be used by AuthProvider
export function useAuthState(): AuthContextType {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem('auth_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        localStorage.removeItem('auth_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Check for admin credentials
    if (email === "admin@admin.com" && password === "123") {
      const adminUser: User = {
        id: "admin-001",
        email,
        firstName: "Admin",
        lastName: "User",
        profileImageUrl: "https://api.dicebear.com/7.x/initials/svg?seed=Admin",
        isAdmin: true
      };
      
      setUser(adminUser);
      localStorage.setItem('auth_user', JSON.stringify(adminUser));
      setIsLoading(false);
      return true;
    }
    
    // Regular user authentication
    if (email && password) {
      const mockUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        email,
        firstName: email.split('@')[0],
        lastName: 'User',
        profileImageUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${email}`,
        isAdmin: false
      };
      
      setUser(mockUser);
      localStorage.setItem('auth_user', JSON.stringify(mockUser));
      setIsLoading(false);
      return true;
    }
    
    setIsLoading(false);
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('auth_user');
  };

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
  };
}