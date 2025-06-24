import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import PersonalCabinetPage from "@/components/PersonalCabinetPage";
import ServiceOrder from "@/components/ServiceOrder";
import ChatBot from "@/components/ChatBot";
import AdminPanel from "@/components/AdminPanel";
import AdminLogin from "@/components/AdminLogin";

export default function Home() {
  const [showServiceOrder, setShowServiceOrder] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  // Admin panel shortcut (Ctrl+Shift+A)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        setShowAdminLogin(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Personal Cabinet Content */}
      <PersonalCabinetPage />
      
      {/* Modals */}
      {showServiceOrder && (
        <ServiceOrder onClose={() => setShowServiceOrder(false)} />
      )}
      
      {showAdminLogin && (
        <AdminLogin 
          onClose={() => setShowAdminLogin(false)} 
          onSuccess={() => setShowAdminPanel(true)}
        />
      )}
      
      {showAdminLogin && (
        <AdminLogin 
          onClose={() => setShowAdminLogin(false)}
          onSuccess={() => {
            setShowAdminLogin(false);
            setShowAdminPanel(true);
          }}
        />
      )}

      {showAdminPanel && (
        <AdminPanel onClose={() => setShowAdminPanel(false)} />
      )}

      {/* Chat Bot */}
      <ChatBot />
    </div>
  );
}
