import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  organizationName?: string;
  unp?: string;
  phone?: string;
  address?: string;
  isAdmin?: boolean;
}

export function useCustomAuth() {
  const { data: user, isLoading, error } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
  });

  return {
    user: user || null,
    isLoading,
    error,
    isAuthenticated: !!user,
  };
}