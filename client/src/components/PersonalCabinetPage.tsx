import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  LayoutDashboard, 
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
  Plus,
  MessageSquare,
  Send,
  Users
} from "lucide-react";
import TrafficChart from "./TrafficChart";
import CertificatePurchase from "./CertificatePurchase";
import DocumentsModal from "./DocumentsModal";
import BillingModal from "./BillingModal";
import KnowledgeBase from "./KnowledgeBase";
import AdminPanel from "./AdminPanel";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function PersonalCabinetPage() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [showCertificatePurchase, setShowCertificatePurchase] = useState(false);
  const [showDocuments, setShowDocuments] = useState(false);
  const [showBilling, setBilling] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showSupportForm, setShowSupportForm] = useState(false);
  const [showKnowledgeBase, setShowKnowledgeBase] = useState(false);
  const [supportSubject, setSupportSubject] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [currentBalance, setCurrentBalance] = useState(1250.00);

  const handleBalanceUpdate = (newBalance: number) => {
    setCurrentBalance(newBalance);
  };

  // Fetch user data to get current balance
  const { data: userData } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/auth/user");
      return await response.json();
    },
    onSuccess: (data) => {
      if (data?.balance) {
        setCurrentBalance(parseFloat(data.balance));
      }
    }
  });
  const [adminResponses, setAdminResponses] = useState<{[key: number]: string}>({});
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Support ticket mutation
  const createTicketMutation = useMutation({
    mutationFn: async (ticketData: any) => {
      const res = await apiRequest("POST", "/api/support-tickets", ticketData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/support-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/support-tickets/messages"] });
      setSupportSubject("");
      setSupportMessage("");
      toast({
        title: "Тикет создан",
        description: "Ваш запрос принят в обработку",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка",
        description: "Не удалось создать тикет",
        variant: "destructive",
      });
    },
  });

  // Admin response mutations
  const handleAdminResponse = (ticketId: number, message: string) => {
    if (!message.trim()) return;
    
    // Send response and mark ticket as resolved
    apiRequest("POST", `/api/support-tickets/${ticketId}/respond`, {
      message: message.trim(),
      isFromSupport: true
    }).then(() => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/support-tickets"] });
      setAdminResponses(prev => ({ ...prev, [ticketId]: '' }));
      toast({
        title: "Ответ отправлен",
        description: "Пользователь получит ваш ответ",
      });
    }).catch(() => {
      toast({
        title: "Ошибка",
        description: "Не удалось отправить ответ",
        variant: "destructive",
      });
    });
  };

  const handleResolveTicket = (ticketId: number) => {
    apiRequest("PATCH", `/api/support-tickets/${ticketId}`, {
      status: "resolved"
    }).then(() => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support-tickets"] });
      toast({
        title: "Тикет решен",
        description: "Тикет помечен как решенный",
      });
    });
  };
  const { user } = useCustomAuth();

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

  const { data: ticketMessages, refetch: refetchMessages } = useQuery({
    queryKey: ['/api/support-tickets/messages'],
    queryFn: async () => {
      try {
        const response = await apiRequest("GET", "/api/support-tickets/messages");
        return await response.json();
      } catch (error) {
        // If auth fails, try with user ID directly
        if (user?.id) {
          const response = await fetch(`/api/support-tickets/messages?userId=${user.id}`);
          const data = await response.json();
          console.log('Support messages fetched:', data);
          return data;
        }
        return [];
      }
    }
  });

  const { data: trafficStats } = useQuery({
    queryKey: ["/api/traffic-stats"],
  });

  // Refetch messages when user changes
  useEffect(() => {
    if (user?.id) {
      refetchMessages();
    }
  }, [user?.id, refetchMessages]);

  const { data: allUsers } = useQuery({
    queryKey: ["/api/admin/users"],
    enabled: user?.email === "admin@admin.by" && user?.id === "admin",
  });

  const { data: allTickets } = useQuery({
    queryKey: ["/api/admin/support-tickets"],
    enabled: user?.email === "admin@admin.by" && user?.id === "admin",
  });

  const menuItems = (user?.email === "admin@admin.by" && user?.id === "admin") ? [
    { id: "orders", label: "Заказы", icon: ShoppingCart },
    { id: "users", label: "Пользователи", icon: Users },
    { id: "messages", label: "Сообщения", icon: MessageSquare },
  ] : [
    { id: "dashboard", label: "Панель управления", icon: LayoutDashboard },
    { id: "services", label: "Мои услуги", icon: Activity },
    { id: "orders", label: "Заказы", icon: ShoppingCart },
    { id: "analytics", label: "Аналитика", icon: BarChart3 },
    { id: "certificates", label: "Сертификаты", icon: ShieldCheck },
    { id: "documents", label: "Документы", icon: FileText },
    { id: "support", label: "Поддержка", icon: Headphones },
    { id: "messages", label: "Сообщения", icon: MessageSquare },
    { id: "billing", label: "Биллинг", icon: CreditCard },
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
              <div className="text-2xl font-bold">{currentBalance.toFixed(2)} BYN</div>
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
      case "certificates":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-secondary">Мои сертификаты</h2>
              <Button onClick={() => setShowCertificatePurchase(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Купить сертификат
              </Button>
            </div>
            {certificates && certificates.length > 0 ? (
              <div className="space-y-4">
                {certificates.map((cert: any) => (
                  <Card key={cert.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>{cert.certificateType}</span>
                        <span className={`px-3 py-1 text-sm rounded-full ${
                          cert.status === 'active' ? 'bg-green-100 text-green-800' :
                          cert.status === 'expired' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {cert.status === 'active' ? 'Активен' :
                           cert.status === 'expired' ? 'Истек' : 'Отозван'}
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Серийный номер</p>
                          <p className="font-medium">{cert.serialNumber}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Действует до</p>
                          <p className="font-medium">{new Date(cert.expiresAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <ShieldCheck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Нет сертификатов</h3>
                  <p className="text-gray-500 mb-4">Приобретите сертификаты для обеспечения безопасности</p>
                  <Button onClick={() => setShowCertificatePurchase(true)}>
                    Купить сертификат
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        );

      case "documents":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-secondary">Корпоративные документы</h2>
              <Button onClick={() => setShowDocuments(true)}>
                <FileText className="w-4 h-4 mr-2" />
                Открыть документы
              </Button>
            </div>
            <Card>
              <CardContent className="text-center py-8">
                <FileText className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Корпоративные документы компании</h3>
                <p className="text-gray-500 mb-4">Политика конфиденциальности, использование cookies, лицензии и разрешения</p>
                <Button onClick={() => setShowDocuments(true)}>
                  Просмотреть документы
                </Button>
              </CardContent>
            </Card>
          </div>
        );

      case "support":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-secondary mb-6">Техническая поддержка</h2>
            
            {/* FAQ Section */}
            <Card>
              <CardHeader>
                <CardTitle>Часто задаваемые вопросы</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      question: "Как проверить скорость интернета?",
                      answer: "Используйте встроенный тест скорости в личном кабинете или внешние сервисы типа speedtest.net. Для точных результатов подключайтесь через кабель, закройте другие программы."
                    },
                    {
                      question: "Что делать при отключении интернета?",
                      answer: "Проверьте подключение кабелей, перезагрузите роутер. Если проблема не решена, обратитесь в техподдержку по телефону +375 17 203-01-01."
                    },
                    {
                      question: "Как изменить тарифный план?",
                      answer: "Смена тарифа доступна в разделе 'Мои услуги'. Выберите новый тариф и подтвердите изменения. Смена происходит с начала следующего месяца."
                    },
                    {
                      question: "Как пополнить баланс?",
                      answer: "Пополнение доступно в разделе 'Биллинг'. Можно использовать банковскую карту или ЕРИП. Средства зачисляются моментально."
                    }
                  ].map((faq, index) => (
                    <div key={index} className="border-b border-gray-200 pb-4">
                      <h4 className="font-medium text-secondary mb-2">{faq.question}</h4>
                      <p className="text-gray-600 text-sm">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Contact Form */}
            <Card>
              <CardHeader>
                <CardTitle>Задать вопрос</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="subject">Тема обращения</Label>
                    <Input
                      id="subject"
                      value={supportSubject}
                      onChange={(e) => setSupportSubject(e.target.value)}
                      placeholder="Кратко опишите проблему"
                    />
                  </div>
                  <div>
                    <Label htmlFor="message">Описание проблемы</Label>
                    <textarea
                      id="message"
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                      placeholder="Подробно опишите вашу проблему или вопрос"
                      className="w-full h-32 p-3 border rounded-lg resize-none"
                    />
                  </div>
                  <Button
                    onClick={() => {
                      if (supportSubject.trim() && supportMessage.trim()) {
                        createTicketMutation.mutate({
                          subject: supportSubject,
                          description: supportMessage,
                          priority: "medium"
                        });
                      }
                    }}
                    disabled={!supportSubject.trim() || !supportMessage.trim() || createTicketMutation.isPending}
                    className="w-full"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {createTicketMutation.isPending ? "Отправка..." : "Отправить обращение"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle>Контактная информация</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <div className="space-y-4">
                      <div>
                        <p className="font-medium">Телефон технической поддержки</p>
                        <p className="text-primary">+375 17 203-01-01</p>
                      </div>
                      <div>
                        <p className="font-medium">Email</p>
                        <p className="text-primary">support@delovaya-set.by</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="space-y-4">
                      <div>
                        <p className="font-medium">Адрес</p>
                        <div className="text-gray-600">
                          <p>220004, Республика Беларусь</p>
                          <p>г. Минск, ул. К. Цеткин, 51, 6 этаж</p>
                          <p>ст. метро Фрунзенская</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case "users":
        if (user?.email === "admin@admin.by" && user?.id === "admin") {
          return (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-secondary mb-6">Управление пользователями</h2>
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Имя</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Организация</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Телефон</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Дата регистрации</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {allUsers && allUsers.length > 0 ? (
                          allUsers.map((userData: any) => (
                            <tr key={userData.id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{userData.email}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {userData.firstName} {userData.lastName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{userData.organizationName}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{userData.phone}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {new Date(userData.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                              Нет пользователей
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        }
        break;

      case "messages":
        if (user?.email === "admin@admin.by" && user?.id === "admin") {
          return (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-secondary mb-6">Обращения в поддержку</h2>
              <div className="space-y-4">
                {allTickets && allTickets.length > 0 ? (
                  allTickets.map((ticket: any) => (
                    <Card key={ticket.id} className="p-4">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold">{ticket.subject}</h3>
                          <p className="text-sm text-gray-600">Тикет: {ticket.ticketNumber}</p>
                          <p className="text-sm text-gray-500">От: {ticket.userId}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          ticket.status === 'resolved' ? 'bg-green-100 text-green-800' :
                          ticket.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {ticket.status === 'resolved' ? 'Решен' :
                           ticket.status === 'in_progress' ? 'В работе' : 'Новый'}
                        </span>
                      </div>
                      <p className="text-gray-700 mb-4">{ticket.description}</p>
                      <div className="space-y-3">
                        <Input
                          placeholder="Введите ответ пользователю..."
                          value={adminResponses[ticket.id] || ''}
                          onChange={(e) => setAdminResponses(prev => ({
                            ...prev,
                            [ticket.id]: e.target.value
                          }))}
                        />
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            onClick={() => handleAdminResponse(ticket.id, adminResponses[ticket.id] || '')}
                            disabled={!adminResponses[ticket.id]?.trim()}
                          >
                            Отправить ответ
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleResolveTicket(ticket.id)}
                          >
                            Решен
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))
                ) : (
                  <Card>
                    <CardContent className="text-center py-8">
                      <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium mb-2">Нет обращений</h3>
                      <p className="text-gray-600">Новые обращения в поддержку появятся здесь</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          );
        } else {
          return (
            <div className="space-y-6">
              {/* User's Support Tickets with embedded responses */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MessageSquare className="mr-2 h-5 w-5" />
                    Мои обращения и ответы
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {supportTickets && supportTickets.length > 0 ? (
                    <div className="space-y-6">
                      {supportTickets.map((ticket: any) => (
                        <div key={ticket.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h4 className="font-medium">{ticket.subject}</h4>
                              <p className="text-sm text-gray-600">Тикет: {ticket.ticketNumber}</p>
                            </div>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              ticket.status === 'resolved' ? 'bg-green-100 text-green-800' :
                              ticket.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {ticket.status === 'resolved' ? 'Решен' :
                               ticket.status === 'in_progress' ? 'В работе' : 'Новый'}
                            </span>
                          </div>
                          <p className="text-gray-700 mb-3">{ticket.description}</p>
                          
                          {/* Show admin responses for this ticket */}
                          <div className="border-t pt-3">
                            <h5 className="font-medium text-sm mb-2">Ответы поддержки:</h5>
                            {(() => {
                              const supportMessages = ticketMessages?.filter((msg: any) => 
                                msg.ticketId === ticket.id && msg.senderType === 'support'
                              ) || [];
                              
                              console.log('Support messages for ticket', ticket.id, ':', supportMessages);
                              
                              if (supportMessages.length > 0) {
                                return (
                                  <div className="space-y-2">
                                    {supportMessages.map((message: any) => (
                                      <div
                                        key={message.id}
                                        className="p-3 rounded-lg text-sm bg-blue-50 border-l-4 border-blue-500"
                                      >
                                        <div className="flex justify-between items-start mb-1">
                                          <span className="font-medium text-xs text-blue-700">
                                            Служба поддержки
                                          </span>
                                          <span className="text-xs text-gray-500">
                                            {new Date(message.createdAt).toLocaleString('ru-RU')}
                                          </span>
                                        </div>
                                        <p className="text-gray-700">{message.message}</p>
                                      </div>
                                    ))}
                                  </div>
                                );
                              } else {
                                return <p className="text-gray-500 text-sm">Ответов пока нет</p>;
                              }
                            })()}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium mb-2">Нет обращений</h3>
                      <p className="text-gray-600">
                        У вас пока нет обращений в поддержку
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          );
        }

      case "billing":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-secondary">Биллинг</h2>
              <Button onClick={() => setBilling(true)}>
                <CreditCard className="w-4 h-4 mr-2" />
                Пополнить баланс
              </Button>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Текущий баланс</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary mb-2">{currentBalance.toFixed(2)} BYN</div>
                  <p className="text-sm text-gray-600">Последнее пополнение: 20.06.2025</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Ежемесячные расходы</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-800 mb-2">385.00 BYN</div>
                  <p className="text-sm text-gray-600">Средний расход в месяц</p>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case "statistics":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-secondary">Аналитика и статистика</h2>
            <TrafficChart />
          </div>
        );
            
            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle>Связаться с нами</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <div className="space-y-4">
                      <div>
                        <p className="font-medium">Телефон технической поддержки</p>
                        <p className="text-primary">+375 17 203-01-01</p>
                      </div>
                      <div>
                        <p className="font-medium">Email</p>
                        <p className="text-primary">info@bn.byy</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="space-y-4">
                      <div>
                        <p className="font-medium">Адрес</p>
                        <div className="text-gray-600">
                          <p>220004, Республика Беларусь</p>
                          <p>г. Минск, ул. К. Цеткин, 51, 6 этаж</p>
                          <p>ст. метро Фрунзенская</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* FAQ */}
            <Card>
              <CardHeader>
                <CardTitle>Часто задаваемые вопросы</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      question: "Как проверить скорость интернета?",
                      answer: "Используйте встроенный тест скорости в личном кабинете или внешние сервисы типа speedtest.net. Для точных результатов подключайтесь через кабель, закройте другие программы."
                    },
                    {
                      question: "Что делать при отсутствии интернета?",
                      answer: "1) Проверьте все кабельные соединения 2) Перезагрузите роутер (выключите на 30 сек) 3) Проверьте индикаторы на оборудовании 4) Обратитесь в техподдержку: +375 17 203-01-01"
                    },
                    {
                      question: "Как настроить Wi-Fi роутер?",
                      answer: "1) Подключите роутер к питанию и интернету 2) Откройте 192.168.1.1 в браузере 3) Войдите (admin/admin) 4) Настройте название сети и пароль 5) Сохраните настройки"
                    },
                    {
                      question: "Как изменить тарифный план?",
                      answer: "Смена тарифа доступна в личном кабинете в разделе 'Мои услуги' или по телефону поддержки. Изменения вступают в силу с начала следующего расчетного периода."
                    },
                    {
                      question: "Работает ли интернет при отключении электричества?",
                      answer: "При отключении электричества работает резервное питание узлов связи до 4 часов. Для работы домашнего оборудования необходим источник бесперебойного питания."
                    }
                  ].map((faq, index) => (
                    <details key={index} className="border border-gray-200 rounded-lg transition-all duration-200 hover:shadow-sm">
                      <summary className="p-4 cursor-pointer hover:bg-gray-50 font-medium transition-colors duration-200 flex items-center justify-between">
                        <span>{faq.question}</span>
                        <span className="text-gray-400 transition-transform duration-200 [details[open]>&]:rotate-180">
                          ▼
                        </span>
                      </summary>
                      <div className="p-4 pt-0 text-gray-600 animate-fade-in">
                        {faq.answer}
                      </div>
                    </details>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Support Form */}
            <Card>
              <CardHeader>
                <CardTitle>Обратиться в поддержку</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  
                  try {
                    await apiRequest("POST", "/api/support/contact", {
                      subject: formData.get('subject'),
                      message: formData.get('message')
                    });
                    
                    toast({
                      title: "Обращение отправлено",
                      description: "Мы получили ваше обращение и ответим в ближайшее время",
                    });
                    
                    e.currentTarget.reset();
                  } catch (error) {
                    toast({
                      title: "Ошибка",
                      description: "Не удалось отправить обращение. Попробуйте снова.",
                      variant: "destructive",
                    });
                  }
                }} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Тема обращения</label>
                    <select name="subject" className="w-full p-3 border border-gray-300 rounded-lg">
                      <option value="technical">Техническая проблема</option>
                      <option value="billing">Вопрос по тарифам</option>
                      <option value="plan_change">Смена тарифного плана</option>
                      <option value="payment">Проблемы с оплатой</option>
                      <option value="other">Другое</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Сообщение</label>
                    <textarea 
                      name="message"
                      rows={4} 
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      placeholder="Опишите вашу проблему или вопрос..."
                      required
                    ></textarea>
                  </div>
                  <Button type="submit" className="w-full">
                    Отправить обращение
                  </Button>
                </form>
              </CardContent>
            </Card>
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

        {/* Modals */}
        {showCertificatePurchase && (
          <CertificatePurchase onClose={() => setShowCertificatePurchase(false)} />
        )}
        
        {showDocuments && (
          <DocumentsModal onClose={() => setShowDocuments(false)} />
        )}
        
        {showBilling && (
          <BillingModal 
            onClose={() => setBilling(false)} 
            onBalanceUpdate={handleBalanceUpdate}
          />
        )}

        {showKnowledgeBase && (
          <KnowledgeBase onClose={() => setShowKnowledgeBase(false)} />
        )}

        {/* Keyboard shortcut for admin access */}
        <div
          className="fixed inset-0 pointer-events-none"
          onKeyDown={(e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'A' && user?.email === "admin@admin.by") {
              setShowAdminPanel(true);
            }
          }}
          tabIndex={-1}
        />
      </div>
    </div>
  );
}