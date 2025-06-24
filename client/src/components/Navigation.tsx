import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Network, Menu, X, User, LogOut } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import CustomAuth from "./CustomAuth";

interface NavigationProps {
  onPersonalCabinet?: () => void;
}

export default function Navigation({ onPersonalCabinet }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [location] = useLocation();
  const { user, isAuthenticated, isLoading } = useCustomAuth();

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center cursor-pointer">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Network className="w-5 h-5 text-white" />
              </div>
              <span className="ml-3 text-xl font-bold text-secondary">Деловая сеть</span>
            </Link>
            <div className="hidden md:ml-8 md:flex md:space-x-8">
              <Link href="/services" className={`px-3 py-2 text-sm font-medium transition-colors ${
                isActive("/services") ? "text-primary" : "text-gray-600 hover:text-primary"
              }`}>
                Услуги
              </Link>
              <Link href="/solutions" className={`px-3 py-2 text-sm font-medium transition-colors ${
                isActive("/solutions") ? "text-primary" : "text-gray-600 hover:text-primary"
              }`}>
                Решения
              </Link>
              <Link href="/support" className={`px-3 py-2 text-sm font-medium transition-colors ${
                isActive("/support") ? "text-primary" : "text-gray-600 hover:text-primary"
              }`}>
                Поддержка
              </Link>
              <Link href="/about" className={`px-3 py-2 text-sm font-medium transition-colors ${
                isActive("/about") ? "text-primary" : "text-gray-600 hover:text-primary"
              }`}>
                О компании
              </Link>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-4">
            {!isLoading && (
              <>
                {isAuthenticated ? (
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <User className="w-4 h-4" />
                      <span>{user?.email || 'Пользователь'}</span>
                    </div>
                    {location !== "/" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.location.href = "/"}
                      >
                        Личный кабинет
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={async () => {
                        try {
                          await fetch('/api/auth/logout', { method: 'POST' });
                          window.location.reload();
                        } catch (error) {
                          console.error('Logout error:', error);
                          window.location.reload();
                        }
                      }}
                      className="text-gray-600 hover:text-primary"
                    >
                      <LogOut className="w-4 h-4 mr-1" />
                      Выйти
                    </Button>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => setShowAuth(true)}
                    className="bg-primary hover:bg-primary/90"
                  >
                    Войти
                  </Button>
                )}
              </>
            )}
          </div>
          
          <div className="md:hidden flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleMobileMenu}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>
      </div>
      
      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link href="/services" className="block px-3 py-2 text-base font-medium text-gray-600 hover:text-primary">
              Услуги
            </Link>
            <Link href="/solutions" className="block px-3 py-2 text-base font-medium text-gray-600 hover:text-primary">
              Решения
            </Link>
            <Link href="/support" className="block px-3 py-2 text-base font-medium text-gray-600 hover:text-primary">
              Поддержка
            </Link>
            <Link href="/about" className="block px-3 py-2 text-base font-medium text-gray-600 hover:text-primary">
              О компании
            </Link>
            <div className="px-3 py-2 space-y-2">
              {isAuthenticated ? (
                <>
                  {location !== "/" && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={onPersonalCabinet}
                    >
                      Личный кабинет
                    </Button>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={async () => {
                      try {
                        await fetch('/api/auth/logout', { method: 'POST' });
                        window.location.reload();
                      } catch (error) {
                        console.error('Logout error:', error);
                        window.location.reload();
                      }
                    }}
                  >
                    Выйти
                  </Button>
                </>
              ) : (
                <>
                  <Button 
                    size="sm" 
                    className="w-full"
                    onClick={() => setShowAuth(true)}
                  >
                    Войти
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Auth Modal */}
      {showAuth && (
        <CustomAuth onClose={() => setShowAuth(false)} />
      )}
    </nav>
  );
}
