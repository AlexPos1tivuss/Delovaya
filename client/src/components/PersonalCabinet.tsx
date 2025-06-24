import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  LayoutDashboard, 
  Settings, 
  CreditCard, 
  BarChart3, 
  ShoppingCart, 
  ShieldCheck, 
  FileText, 
  Headphones,
  Wallet,
  Activity,
  Ticket,
  Check,
  X
} from "lucide-react";
import TrafficChart from "./TrafficChart";

interface PersonalCabinetProps {
  onClose: () => void;
}

export default function PersonalCabinet({ onClose }: PersonalCabinetProps) {
  const [activeSection, setActiveSection] = useState("dashboard");

  const { data: userServices } = useQuery({
    queryKey: ["/api/user-services"],
  });

  const { data: orders } = useQuery({
    queryKey: ["/api/orders"],
  });

  const { data: certificates } = useQuery({
    queryKey: ["/api/certificates"],
  });

  const { data: documents } = useQuery({
    queryKey: ["/api/documents"],
  });

  const { data: supportTickets } = useQuery({
    queryKey: ["/api/support-tickets"],
  });

  const { data: trafficStats } = useQuery({
    queryKey: ["/api/traffic-stats"],
  });

  const menuItems = [
    { id: "dashboard", label: "Обзор", icon: LayoutDashboard },
    { id: "services", label: "Управление услугами", icon: Settings },
    { id: "balance", label: "Баланс и платежи", icon: CreditCard },
    { id: "statistics", label: "Статистика трафика", icon: BarChart3 },
    { id: "orders", label: "Заказы", icon: ShoppingCart },
    { id: "certificates", label: "Сертификаты ЭП", icon: ShieldCheck },
    { id: "documents", label: "Документооборот", icon: FileText },
    { id: "support", label: "Поддержка", icon: Headphones },
  ];

  const renderSection = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <div>
            <h3 className="text-2xl font-bold text-secondary mb-6">Обзор аккаунта</h3>
            
            {/* Quick Stats */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Текущий баланс</div>
                      <div className="text-2xl font-bold text-primary">1,250.00 BYN</div>
                    </div>
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Wallet className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Активных услуг</div>
                      <div className="text-2xl font-bold text-accent">{userServices?.length || 0}</div>
                    </div>
                    <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                      <Activity className="w-6 h-6 text-accent" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Открытых заявок</div>
                      <div className="text-2xl font-bold text-secondary">
                        {supportTickets?.filter(t => t.status === 'open').length || 0}
                      </div>
                    </div>
                    <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                      <Ticket className="w-6 h-6 text-secondary" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Последняя активность</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                        <Check className="w-4 h-4 text-green-600" />
                      </div>
                      <div>
                        <div className="font-medium">Платеж принят</div>
                        <div className="text-sm text-gray-600">Пополнение баланса на 500 BYN</div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">2 часа назад</div>
                  </div>
                  
                  <div className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                        <Settings className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium">Обновление тарифа</div>
                        <div className="text-sm text-gray-600">Переход на тариф "Бизнес Pro"</div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">1 день назад</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case "statistics":
        return (
          <div>
            <h3 className="text-2xl font-bold text-secondary mb-6">Статистика трафика</h3>
            <TrafficChart data={trafficStats} />
          </div>
        );

      case "services":
        return (
          <div>
            <h3 className="text-2xl font-bold text-secondary mb-6">Управление услугами</h3>
            <div className="space-y-4">
              {userServices?.map((service, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold">Услуга #{service.id}</h4>
                        <p className="text-sm text-gray-600">Статус: {service.status}</p>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{service.monthlyPrice} BYN/мес</div>
                        <Button size="sm" variant="outline">Управление</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )) || (
                <div className="text-center py-8 text-gray-500">
                  Активных услуг не найдено
                </div>
              )}
            </div>
          </div>
        );

      case "orders":
        return (
          <div>
            <h3 className="text-2xl font-bold text-secondary mb-6">Заказы</h3>
            <div className="space-y-4">
              {orders?.map((order) => (
                <Card key={order.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold">Заказ {order.orderNumber}</h4>
                        <p className="text-sm text-gray-600">{order.serviceType}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{order.totalAmount} BYN</div>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          order.status === 'completed' ? 'bg-green-100 text-green-800' :
                          order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )) || (
                <div className="text-center py-8 text-gray-500">
                  Заказов не найдено
                </div>
              )}
            </div>
          </div>
        );

      case "certificates":
        return (
          <div>
            <h3 className="text-2xl font-bold text-secondary mb-6">Сертификаты ЭП</h3>
            <div className="space-y-4">
              {certificates?.map((cert) => (
                <Card key={cert.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold">Сертификат {cert.serialNumber}</h4>
                        <p className="text-sm text-gray-600">Тип: {cert.certificateType}</p>
                        <p className="text-xs text-gray-500">
                          Действует до: {new Date(cert.expiresAt).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          cert.status === 'active' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {cert.status}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )) || (
                <div className="text-center py-8 text-gray-500">
                  Сертификатов не найдено
                </div>
              )}
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-8 text-gray-500">
            Раздел в разработке
          </div>
        );
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] p-0">
        <DialogHeader className="bg-primary text-white p-6">
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-bold">Личный кабинет</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="flex h-full">
          {/* Sidebar */}
          <div className="w-64 bg-gray-50 border-r border-gray-200 p-6">
            <div className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    key={item.id}
                    variant={activeSection === item.id ? "default" : "ghost"}
                    className="w-full justify-start"
                    onClick={() => setActiveSection(item.id)}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {item.label}
                  </Button>
                );
              })}
            </div>
          </div>
          
          {/* Main Content */}
          <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
            {renderSection()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
