import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
  Check
} from "lucide-react";
import TrafficChart from "./TrafficChart";

export default function PersonalCabinetPage() {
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
    { id: "dashboard", label: "Панель управления", icon: LayoutDashboard },
    { id: "services", label: "Мои услуги", icon: Activity },
    { id: "orders", label: "Заказы", icon: ShoppingCart },
    { id: "analytics", label: "Аналитика", icon: BarChart3 },
    { id: "certificates", label: "Сертификаты", icon: ShieldCheck },
    { id: "documents", label: "Документы", icon: FileText },
    { id: "support", label: "Поддержка", icon: Headphones },
    { id: "billing", label: "Биллинг", icon: CreditCard },
    { id: "settings", label: "Настройки", icon: Settings },
  ];

  const renderDashboard = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-secondary mb-6">Панель управления</h2>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Активные услуги</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userServices?.length || 0}</div>
              <p className="text-xs text-muted-foreground">подключено</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Заказы</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orders?.length || 0}</div>
              <p className="text-xs text-muted-foreground">всего заказов</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Тикеты</CardTitle>
              <Ticket className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{supportTickets?.length || 0}</div>
              <p className="text-xs text-muted-foreground">обращений</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Баланс</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1,250₽</div>
              <p className="text-xs text-muted-foreground">текущий баланс</p>
            </CardContent>
          </Card>
        </div>
        
        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Последние заказы</CardTitle>
            </CardHeader>
            <CardContent>
              {orders && orders.length > 0 ? (
                <div className="space-y-3">
                  {orders.slice(0, 3).map((order: any) => (
                    <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{order.orderNumber}</p>
                        <p className="text-sm text-gray-600">{order.serviceType}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        order.status === 'completed' ? 'bg-green-100 text-green-800' :
                        order.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.status === 'completed' ? 'Завершен' :
                         order.status === 'in_progress' ? 'В работе' : 'Ожидает'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">Заказов пока нет</p>
              )}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Активные услуги</CardTitle>
            </CardHeader>
            <CardContent>
              {userServices && userServices.length > 0 ? (
                <div className="space-y-3">
                  {userServices.slice(0, 3).map((service: any) => (
                    <div key={service.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{service.name}</p>
                        <p className="text-sm text-gray-600">до {new Date(service.expiryDate).toLocaleDateString()}</p>
                      </div>
                      <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                        Активна
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">Подключенных услуг нет</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  const renderServices = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-secondary">Мои услуги</h2>
      {userServices && userServices.length > 0 ? (
        <div className="grid gap-6">
          {userServices.map((service: any) => (
            <Card key={service.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{service.name}</span>
                  <span className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded-full">
                    Активна
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Тарифный план</p>
                    <p className="font-medium">{service.planName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Действует до</p>
                    <p className="font-medium">{new Date(service.expiryDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Ежемесячная плата</p>
                    <p className="font-medium">{service.monthlyFee}₽</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Статус</p>
                    <p className="font-medium text-green-600">Активна</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Нет подключенных услуг</h3>
            <p className="text-gray-500">Подключите услуги для управления ими здесь</p>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-secondary">Аналитика трафика</h2>
      <Card>
        <CardHeader>
          <CardTitle>Статистика использования</CardTitle>
        </CardHeader>
        <CardContent>
          <TrafficChart data={trafficStats} />
        </CardContent>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return renderDashboard();
      case "services":
        return renderServices();
      case "analytics":
        return renderAnalytics();
      case "orders":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-secondary">Мои заказы</h2>
            {orders && orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map((order: any) => (
                  <Card key={order.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>Заказ #{order.orderNumber}</span>
                        <span className={`px-3 py-1 text-sm rounded-full ${
                          order.status === 'completed' ? 'bg-green-100 text-green-800' :
                          order.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status === 'completed' ? 'Завершен' :
                           order.status === 'in_progress' ? 'В работе' : 'Ожидает'}
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Услуга</p>
                          <p className="font-medium">{order.serviceType}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Дата заказа</p>
                          <p className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Сумма</p>
                          <p className="font-medium">{order.totalAmount}₽</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Заказов пока нет</h3>
                  <p className="text-gray-500">Здесь будут отображаться ваши заказы</p>
                </CardContent>
              </Card>
            )}
          </div>
        );
      default:
        return (
          <div className="text-center py-8">
            <h2 className="text-2xl font-bold text-secondary mb-4">Раздел в разработке</h2>
            <p className="text-gray-600">Этот раздел скоро будет доступен</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Личный кабинет</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <nav className="space-y-1">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveSection(item.id)}
                        className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-none transition-colors ${
                          activeSection === item.id
                            ? "bg-primary text-white"
                            : "text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        <Icon className="mr-3 h-4 w-4" />
                        {item.label}
                      </button>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}