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

export default function PersonalCabinetPage() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [showCertificatePurchase, setShowCertificatePurchase] = useState(false);
  const [showDocuments, setShowDocuments] = useState(false);
  const [showBilling, setShowBilling] = useState(false);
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
    enabled: !!useCustomAuth().user,
  });

  // Update balance when user data changes
  useEffect(() => {
    if (userData?.balance) {
      setCurrentBalance(parseFloat(userData.balance));
    }
  }, [userData]);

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
    apiRequest("POST", `/api/admin/tickets/${ticketId}/respond`, {
      message: message
    }).then(() => {
      setAdminResponses(prev => ({
        ...prev,
        [ticketId]: ''
      }));
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/support-tickets/messages"] });
      toast({
        title: "Ответ отправлен",
        description: "Ваш ответ сохранен в системе",
      });
    }).catch(() => {
      toast({
        title: "Ошибка",
        description: "Не удалось отправить ответ",
        variant: "destructive",
      });
    });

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

  const handleOrderStatusChange = async (orderId: number, newStatus: string) => {
    try {
      await apiRequest("PATCH", `/api/admin/orders/${orderId}`, { status: newStatus });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      toast({
        title: "Статус обновлен",
        description: "Статус заказа успешно изменен",
      });
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось изменить статус заказа",
        variant: "destructive",
      });
    }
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

  const { data: allOrders } = useQuery({
    queryKey: ["/api/admin/orders"],
    enabled: user?.email === "admin@admin.by" && user?.id === "admin",
  });

  const { data: allTickets } = useQuery({
    queryKey: ["/api/admin/support-tickets"],
    enabled: user?.email === "admin@admin.by" && user?.id === "admin",
  });

  const menuItems = user?.email === "admin@admin.by" && user?.id === "admin" ? [
    { id: "dashboard", label: "Аналитика", icon: BarChart3 },
    { id: "users", label: "Пользователи", icon: Users },
    { id: "orders", label: "Заказы", icon: ShoppingCart },
    { id: "messages", label: "Сообщения", icon: MessageSquare }
  ] : [
    { id: "dashboard", label: "Обзор", icon: LayoutDashboard },
    { id: "services", label: "Услуги", icon: ShoppingCart },
    { id: "balance", label: "Баланс", icon: CreditCard },
    { id: "statistics", label: "Аналитика", icon: BarChart3 },
    { id: "certificates", label: "Сертификаты", icon: ShieldCheck },
    { id: "documents", label: "Документы", icon: FileText },
    { id: "support", label: "Поддержка", icon: Headphones }
  ];

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        if (user?.email === "admin@admin.by" && user?.id === "admin") {
          return (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-secondary mb-6">Административная панель</h2>
              
              {/* Admin Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Всего пользователей</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{allUsers?.length || 0}</div>
                    <p className="text-xs text-muted-foreground">зарегистрировано</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Заказы</CardTitle>
                    <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{allOrders?.length || 0}</div>
                    <p className="text-xs text-muted-foreground">всего заказов</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Тикеты поддержки</CardTitle>
                    <Ticket className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{allTickets?.length || 0}</div>
                    <p className="text-xs text-muted-foreground">обращений</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Активные услуги</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">127</div>
                    <p className="text-xs text-muted-foreground">подключено</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          );
        } else {
          return (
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
              </div>
            </div>
          );
        }

      case "statistics":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-secondary">Аналитика и статистика</h2>
            <TrafficChart />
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
                      answer: "Пополнение доступно в разделе 'Биллинг'. Можно использовать банковскую карту. Средства зачисляются моментально."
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
                    <label htmlFor="subject" className="block text-sm font-medium mb-2">Тема обращения</label>
                    <input
                      id="subject"
                      type="text"
                      value={supportSubject}
                      onChange={(e) => setSupportSubject(e.target.value)}
                      placeholder="Кратко опишите проблему"
                      className="w-full p-3 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium mb-2">Описание проблемы</label>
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
                    disabled={createTicketMutation.isPending}
                    className="w-full"
                  >
                    {createTicketMutation.isPending ? "Отправка..." : "Отправить обращение"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case "balance":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-secondary">Биллинг и платежи</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Текущий баланс</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary mb-2">{currentBalance.toFixed(2)} BYN</div>
                  <p className="text-sm text-gray-600">Последнее пополнение: 20.06.2025</p>
                  <Button 
                    onClick={() => setShowBilling(true)}
                    className="w-full mt-4"
                  >
                    Пополнить баланс
                  </Button>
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

      case "services":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-secondary">Мои услуги</h2>
            
            <Card>
              <CardHeader>
                <CardTitle>Активные услуги</CardTitle>
              </CardHeader>
              <CardContent>
                {userServices && userServices.length > 0 ? (
                  <div className="space-y-4">
                    {userServices.map((service: any) => (
                      <div key={service.id} className="flex justify-between items-center p-4 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{service.name}</h3>
                          <p className="text-sm text-gray-600">{service.description}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{service.price} BYN/мес</p>
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Активна</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">У вас пока нет активных услуг</p>
                    <Button onClick={() => window.location.href = '/services'}>
                      Подключить услуги
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case "certificates":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-secondary">Сертификаты безопасности</h2>
            
            <Card>
              <CardHeader>
                <CardTitle>Мои сертификаты</CardTitle>
              </CardHeader>
              <CardContent>
                {certificates && certificates.length > 0 ? (
                  <div className="space-y-4">
                    {certificates.map((cert: any) => (
                      <div key={cert.id} className="flex justify-between items-center p-4 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{cert.type}</h3>
                          <p className="text-sm text-gray-600">Действует до: {new Date(cert.expiresAt).toLocaleDateString()}</p>
                        </div>
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Активен</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">У вас пока нет сертификатов</p>
                    <Button onClick={() => setShowCertificatePurchase(true)}>
                      Приобрести сертификат
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case "documents":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-secondary">Документы</h2>
            
            <Card>
              <CardHeader>
                <CardTitle>Мои документы</CardTitle>
              </CardHeader>
              <CardContent>
                {documents && documents.length > 0 ? (
                  <div className="space-y-4">
                    {documents.map((doc: any) => (
                      <div key={doc.id} className="flex justify-between items-center p-4 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{doc.title}</h3>
                          <p className="text-sm text-gray-600">Загружен: {new Date(doc.createdAt).toLocaleDateString()}</p>
                        </div>
                        <Button variant="outline" size="sm">
                          Скачать
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">У вас пока нет документов</p>
                    <Button onClick={() => setShowDocuments(true)}>
                      Просмотреть договоры
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case "users":
        if (user?.email === "admin@admin.by" && user?.id === "admin") {
          return (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-secondary">Управление пользователями</h2>
              
              <Card>
                <CardHeader>
                  <CardTitle>Пользователи системы</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Имя</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Организация</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Баланс</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Дата регистрации</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {allUsers && allUsers.length > 0 ? (
                          allUsers.map((userData: any) => (
                            <tr key={userData.id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{userData.email}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {userData.firstName} {userData.lastName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{userData.organizationName}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{userData.balance} BYN</td>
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
                          <h3 className="font-bold text-lg">{ticket.subject}</h3>
                          <p className="text-sm text-gray-600">#{ticket.ticketNumber}</p>
                          <p className="text-sm text-gray-500">от {ticket.user?.email}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs ${
                          ticket.status === 'open' ? 'bg-red-100 text-red-800' :
                          ticket.status === 'responded' ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {ticket.status === 'open' ? 'Открыт' :
                           ticket.status === 'responded' ? 'Отвечен' : 'Решен'}
                        </span>
                      </div>
                      
                      <p className="text-gray-700 mb-4">{ticket.description}</p>
                      
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Ответ администратора..."
                          value={adminResponses[ticket.id] || ''}
                          onChange={(e) => setAdminResponses(prev => ({
                            ...prev,
                            [ticket.id]: e.target.value
                          }))}
                          className="flex-1 p-2 border rounded"
                        />
                        <Button
                          onClick={() => handleAdminResponse(ticket.id, adminResponses[ticket.id] || '')}
                          disabled={!adminResponses[ticket.id]?.trim()}
                          size="sm"
                        >
                          <Send className="w-4 h-4 mr-1" />
                          Ответить
                        </Button>
                      </div>
                    </Card>
                  ))
                ) : (
                  <p className="text-gray-500 text-center">Нет обращений</p>
                )}
              </div>
            </div>
          );
        }
        break;

      case "orders":
        if (user?.email === "admin@admin.by" && user?.id === "admin") {
          return (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-secondary">Управление заказами</h2>
              
              <Card>
                <CardHeader>
                  <CardTitle>Все заказы</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Номер заказа</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Пользователь</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Услуга</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Сумма</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Статус</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Дата</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {allOrders && allOrders.length > 0 ? (
                          allOrders.map((order: any) => (
                            <tr key={order.id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.orderNumber}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.userEmail || 'Неизвестно'}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.serviceName}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.totalAmount} BYN</td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <select 
                                  value={order.status}
                                  onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                                  className="px-2 py-1 rounded text-xs border"
                                >
                                  <option value="pending">В ожидании</option>
                                  <option value="processing">В обработке</option>
                                  <option value="completed">Выполнен</option>
                                  <option value="cancelled">Отменен</option>
                                </select>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                              Нет заказов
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
        } else {
          return (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-secondary">Мои заказы</h2>
              
              <Card>
                <CardHeader>
                  <CardTitle>История заказов</CardTitle>
                </CardHeader>
                <CardContent>
                  {orders && orders.length > 0 ? (
                    <div className="space-y-4">
                      {orders.map((order: any) => (
                        <div key={order.id} className="flex justify-between items-center p-4 border rounded-lg">
                          <div>
                            <h3 className="font-medium">Заказ #{order.orderNumber}</h3>
                            <p className="text-sm text-gray-600">{order.serviceName}</p>
                            <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">{order.totalAmount} BYN</p>
                            <span className={`text-xs px-2 py-1 rounded ${
                              order.status === 'completed' ? 'bg-green-100 text-green-800' :
                              order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.status === 'completed' ? 'Выполнен' :
                               order.status === 'processing' ? 'В работе' : 'В ожидании'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500 mb-4">У вас пока нет заказов</p>
                      <Button onClick={() => window.location.href = '/services'}>
                        Оформить заказ
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          );
        }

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
            onClose={() => setShowBilling(false)} 
            onBalanceUpdate={handleBalanceUpdate}
          />
        )}

        {showKnowledgeBase && (
          <KnowledgeBase onClose={() => setShowKnowledgeBase(false)} />
        )}
      </div>
    </div>
  );
}