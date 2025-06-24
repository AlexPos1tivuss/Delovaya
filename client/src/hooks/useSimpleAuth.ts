import { useState, useEffect, createContext, useContext } from "react";

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  organization?: string;
  unp?: string;
  phone?: string;
  address?: string;
  isAdmin?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  registerUser: (userData: Omit<User, 'id'>) => Promise<User>;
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
    
    try {
      // Check if admin login (email field is exactly "admin")
      const isAdminLogin = email === "admin";
      
      if (isAdminLogin) {
        const adminUser: User = {
          id: "admin",
          email: "admin@delovaya-set.by",
          firstName: "Администратор",
          lastName: "Системы",
          profileImageUrl: `https://api.dicebear.com/7.x/initials/svg?seed=admin`,
          isAdmin: true
        };
        
        setUser(adminUser);
        localStorage.setItem('auth_user', JSON.stringify(adminUser));
        setIsLoading(false);
        return true;
      }
      
      // Try to get user from localStorage (for demo purposes)
      const storedUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
      const foundUser = storedUsers.find((u: User) => u.email === email);
      
      if (foundUser) {
        setUser(foundUser);
        localStorage.setItem('auth_user', JSON.stringify(foundUser));
        setIsLoading(false);
        return true;
      }
      
      // If not found and credentials provided, create basic user
      if (email && password) {
        const basicUser: User = {
          id: Math.random().toString(36).substr(2, 9),
          email,
          firstName: email.split('@')[0],
          lastName: 'User',
          profileImageUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${email}`,
          isAdmin: false
        };
        
        setUser(basicUser);
        localStorage.setItem('auth_user', JSON.stringify(basicUser));
        setIsLoading(false);
        return true;
      }
      
    } catch (error) {
      console.error('Login error:', error);
    }
    
    setIsLoading(false);
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('auth_user');
  };

  const registerUser = async (userData: Omit<User, 'id'>) => {
    try {
      // Store user in localStorage for demo
      const storedUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
      const newUser = {
        ...userData,
        id: Math.random().toString(36).substr(2, 9),
        isAdmin: false
      };
      
      storedUsers.push(newUser);
      localStorage.setItem('registered_users', JSON.stringify(storedUsers));
      
      return newUser;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
  };
}