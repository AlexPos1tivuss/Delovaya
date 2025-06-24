import { useState } from "react";
import Navigation from "@/components/Navigation";
import PersonalCabinet from "@/components/PersonalCabinet";
import ServiceOrder from "@/components/ServiceOrder";
import ChatBot from "@/components/ChatBot";
import AdminPanel from "@/components/AdminPanel";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  const { user } = useAuth();
  const [showPersonalCabinet, setShowPersonalCabinet] = useState(false);
  const [showServiceOrder, setShowServiceOrder] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  // Admin panel shortcut (Ctrl+Shift+A)
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'A') {
      setShowAdminPanel(true);
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation 
        user={user}
        onLogout={handleLogout}
        onPersonalCabinet={() => setShowPersonalCabinet(true)}
      />
      
      {/* Welcome Dashboard */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary mb-2">
            Добро пожаловать, {user?.firstName || 'Пользователь'}!
          </h1>
          <p className="text-gray-600">
            Управляйте услугами и отслеживайте статистику в личном кабинете
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div 
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setShowPersonalCabinet(true)}
          >
            <h3 className="text-lg font-semibold text-secondary mb-2">Личный кабинет</h3>
            <p className="text-gray-600 text-sm">
              Управление услугами, баланс, статистика
            </p>
          </div>
          
          <div 
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setShowServiceOrder(true)}
          >
            <h3 className="text-lg font-semibold text-secondary mb-2">Заказать услугу</h3>
            <p className="text-gray-600 text-sm">
              Интернет, ЭП, IP-телефония
            </p>
          </div>

          <div 
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setShowAdminPanel(true)}
          >
            <h3 className="text-lg font-semibold text-secondary mb-2">Админ-панель</h3>
            <p className="text-gray-600 text-sm">
              Управление и аналитика (Ctrl+Shift+A)
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showPersonalCabinet && (
        <PersonalCabinet onClose={() => setShowPersonalCabinet(false)} />
      )}
      
      {showServiceOrder && (
        <ServiceOrder onClose={() => setShowServiceOrder(false)} />
      )}
      
      {showAdminPanel && (
        <AdminPanel onClose={() => setShowAdminPanel(false)} />
      )}

      {/* Chat Bot */}
      <ChatBot />
    </div>
  );
}
