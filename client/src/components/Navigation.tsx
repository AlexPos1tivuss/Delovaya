import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Network, Menu, X } from "lucide-react";

interface NavigationProps {
  user?: any;
  onLogin?: () => void;
  onLogout?: () => void;
  onPersonalCabinet?: () => void;
}

export default function Navigation({ user, onLogin, onLogout, onPersonalCabinet }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Network className="w-5 h-5 text-white" />
              </div>
              <span className="ml-3 text-xl font-bold text-secondary">Деловая сеть</span>
            </div>
            <div className="hidden md:ml-8 md:flex md:space-x-8">
              <a href="#home" className="text-gray-900 hover:text-primary px-3 py-2 text-sm font-medium transition-colors">
                Главная
              </a>
              <a href="#services" className="text-gray-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors">
                Услуги
              </a>
              <a href="#solutions" className="text-gray-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors">
                Решения
              </a>
              <a href="#support" className="text-gray-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors">
                Поддержка
              </a>
              <a href="#about" className="text-gray-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors">
                О компании
              </a>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <span className="text-sm text-gray-600">
                  {user.firstName} {user.lastName}
                </span>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={onPersonalCabinet}
                >
                  Личный кабинет
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={onLogout}
                >
                  Выйти
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={onLogin}
                >
                  Войти
                </Button>
                <Button 
                  size="sm"
                  onClick={onLogin}
                >
                  Личный кабинет
                </Button>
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
            <a href="#home" className="block px-3 py-2 text-base font-medium text-gray-900 hover:text-primary">
              Главная
            </a>
            <a href="#services" className="block px-3 py-2 text-base font-medium text-gray-600 hover:text-primary">
              Услуги
            </a>
            <a href="#solutions" className="block px-3 py-2 text-base font-medium text-gray-600 hover:text-primary">
              Решения
            </a>
            <a href="#support" className="block px-3 py-2 text-base font-medium text-gray-600 hover:text-primary">
              Поддержка
            </a>
            <a href="#about" className="block px-3 py-2 text-base font-medium text-gray-600 hover:text-primary">
              О компании
            </a>
            <div className="px-3 py-2 space-y-2">
              {user ? (
                <>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={onPersonalCabinet}
                  >
                    Личный кабинет
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={onLogout}
                  >
                    Выйти
                  </Button>
                </>
              ) : (
                <>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full"
                    onClick={onLogin}
                  >
                    Войти
                  </Button>
                  <Button 
                    size="sm" 
                    className="w-full"
                    onClick={onLogin}
                  >
                    Личный кабинет
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
