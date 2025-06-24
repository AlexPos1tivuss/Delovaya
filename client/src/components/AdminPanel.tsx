import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  BarChart3, 
  Users, 
  ShoppingCart, 
  Headphones,
  X,
  TrendingUp,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  Settings
} from "lucide-react";

interface AdminPanelProps {
  onClose: () => void;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [editingOrder, setEditingOrder] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: analytics } = useQuery({
    queryKey: ["/api/admin/analytics"],
  });

  const { data: supportTickets } = useQuery({
    queryKey: ["/api/admin/support-tickets"],
  });

  const menuItems = [
    { id: "dashboard", label: "Аналитика", icon: BarChart3 },
    { id: "clients", label: "Клиенты", icon: Users },
    { id: "orders", label: "Заказы", icon: ShoppingCart },
    { id: "support", label: "Обращения", icon: Headphones },
    { id: "services", label: "Управление услугами", icon: Settings },
  ];

  const { data: orders } = useQuery({
    queryKey: ["/api/admin/orders"],
  });

  const { data: users } = useQuery({
    queryKey: ["/api/admin/users"],
  });

  const updateOrderMutation = useMutation({
    mutationFn: async (data: { orderId: number; status: string; comment?: string }) => {
      return await apiRequest("PUT", `/api/admin/orders/${data.orderId}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Заказ обновлен",
        description: "Статус заказа успешно изменен",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      setEditingOrder(null);
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось обновить заказ",
        variant: "destructive",
      });
    },
  });

  const renderSection = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <div>
            <h3 className="text-2xl font-bold text-secondary mb-6">Аналитика и статистика</h3>
            
            {/* Key Metrics */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-primary mb-2">
                    {analytics?.totalClients || 0}
                  </div>
                  <div className="text-sm text-gray-600">Всего клиентов</div>
                  <div className="text-xs text-green-600 mt-1">+12% за месяц</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-accent mb-2">
                    {analytics?.activeOrders || 0}
                  </div>
                  <div className="text-sm text-gray-600">Активных заказов</div>
                  <div className="text-xs text-blue-600 mt-1">23 новых</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-secondary mb-2">
                    {analytics?.revenue || "0"}
                  </div>
                  <div className="text-sm text-gray-600">Выручка (BYN)</div>
                  <div className="text-xs text-green-600 mt-1">+8% за месяц</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-red-600 mb-2">
                    {analytics?.openTickets || 0}
                  </div>
                  <div className="text-sm text-gray-600">Открытых тикетов</div>
                  <div className="text-xs text-red-600 mt-1">5 критичных</div>
                </CardContent>
              </Card>
            </div>
            
            {/* Charts and Analytics */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Динамика подключений</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <TrendingUp className="w-12 h-12 mx-auto mb-2" />
                      <div>График будет загружен...</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Распределение услуг</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Интернет</span>
                      <div className="flex items-center">
                        <div className="w-20 h-2 bg-gray-200 rounded-full mr-3">
                          <div className="w-16 h-2 bg-primary rounded-full"></div>
                        </div>
                        <span className="text-sm font-medium">80%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Электронная подпись</span>
                      <div className="flex items-center">
                        <div className="w-20 h-2 bg-gray-200 rounded-full mr-3">
                          <div className="w-3 h-2 bg-accent rounded-full"></div>
                        </div>
                        <span className="text-sm font-medium">15%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">IP-телефония</span>
                      <div className="flex items-center">
                        <div className="w-20 h-2 bg-gray-200 rounded-full mr-3">
                          <div className="w-1 h-2 bg-secondary rounded-full"></div>
                        </div>
                        <span className="text-sm font-medium">5%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case "orders":
        return (
          <div>
            <h3 className="text-2xl font-bold text-secondary mb-6">Управление заказами</h3>
            <div className="space-y-4">
              {orders?.map((order: any) => (
                <Card key={order.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                          <h4 className="font-semibold">Заказ #{order.orderNumber}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            order.status === 'completed' ? 'bg-green-100 text-green-800' :
                            order.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                            order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{order.serviceType}</p>
                        <p className="text-sm text-gray-600">{order.organizationName}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingOrder(order)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {editingOrder && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Редактировать заказ #{editingOrder.orderNumber}</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    updateOrderMutation.mutate({
                      orderId: editingOrder.id,
                      status: formData.get('status') as string,
                      comment: formData.get('comment') as string
                    });
                  }} className="space-y-4">
                    <div>
                      <Label htmlFor="status">Статус</Label>
                      <Select name="status" defaultValue={editingOrder.status}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Ожидает</SelectItem>
                          <SelectItem value="in_progress">В работе</SelectItem>
                          <SelectItem value="completed">Завершен</SelectItem>
                          <SelectItem value="cancelled">Отменен</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="comment">Комментарий</Label>
                      <Input name="comment" placeholder="Добавить комментарий..." />
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" disabled={updateOrderMutation.isPending}>
                        {updateOrderMutation.isPending ? "Сохранение..." : "Сохранить"}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setEditingOrder(null)}>
                        Отмена
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        );

      case "clients":
        return (
          <div>
            <h3 className="text-2xl font-bold text-secondary mb-6">Управление клиентами</h3>
            <div className="space-y-4">
              {users?.map((user: any) => (
                <Card key={user.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold">{user.firstName} {user.lastName}</h4>
                        <p className="text-sm text-gray-600">{user.email}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          Регистрация: {new Date(user.createdAt).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                          Активный
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case "support":
        return (
          <div>
            <h3 className="text-2xl font-bold text-secondary mb-6">Обращения в поддержку</h3>
            <div className="space-y-4">
              {supportTickets?.map((ticket: any) => (
                <Card key={ticket.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold">Тикет #{ticket.id}</h4>
                        <p className="text-sm text-gray-600 mt-1">{ticket.subject}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(ticket.createdAt).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          ticket.priority === 'high' ? 'bg-red-100 text-red-800' :
                          ticket.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {ticket.priority}
                        </span>
                        <div className="mt-2">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            ticket.status === 'open' ? 'bg-blue-100 text-blue-800' :
                            ticket.status === 'resolved' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {ticket.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )) || (
                <div className="text-center py-8 text-gray-500">
                  Обращений не найдено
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
        <DialogHeader className="bg-secondary text-white p-6">
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-bold">Административная панель</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="flex h-full">
          {/* Admin Sidebar */}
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
          
          {/* Admin Content */}
          <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
            {renderSection()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
