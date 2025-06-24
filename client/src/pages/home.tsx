import { useState } from "react";
import Navigation from "@/components/Navigation";
import PersonalCabinetPage from "@/components/PersonalCabinetPage";
import ServiceOrder from "@/components/ServiceOrder";
import ChatBot from "@/components/ChatBot";
import AdminPanel from "@/components/AdminPanel";

export default function Home() {
  const [showServiceOrder, setShowServiceOrder] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // Admin panel shortcut (Ctrl+Shift+A)
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'A') {
      setShowAdminPanel(true);
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Personal Cabinet Content */}
      <PersonalCabinetPage />
      
      {/* Modals */}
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
