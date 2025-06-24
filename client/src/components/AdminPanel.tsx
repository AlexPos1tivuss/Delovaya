import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { 
  X, 
  Users, 
  ShoppingCart, 
  BarChart3, 
  Ticket,
  TrendingUp,
  UserCheck,
  MessageSquare
} from "lucide-react";

interface AdminPanelProps {
  onClose: () => void;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const { user } = useCustomAuth();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [ticketResponse, setTicketResponse] = useState("");

  // Check if user is admin
  if (user?.email !== "admin@admin.by") {
    return null;
  }

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        // Fetch analytics
        const analyticsRes = await fetch('/api/admin/analytics');
        if (analyticsRes.ok) {
          const analyticsData = await analyticsRes.json();
          setStats(analyticsData);
        }

        // Fetch all users
        const usersRes = await fetch('/api/admin/users');
        if (usersRes.ok) {
          const usersData = await usersRes.json();
          setUsers(usersData);
        }

        // Fetch all orders
        const ordersRes = await fetch('/api/admin/orders');
        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          setOrders(ordersData);
        }

        // Fetch all support tickets
        const ticketsRes = await fetch('/api/admin/support-tickets');
        if (ticketsRes.ok) {
          const ticketsData = await ticketsRes.json();
          setTickets(ticketsData);
        }

        // Fetch all payments
        const paymentsRes = await fetch('/api/admin/payments');
        if (paymentsRes.ok) {
          const paymentsData = await paymentsRes.json();
          setPayments(paymentsData);
        }
      } catch (error) {
        console.error('Error fetching admin data:', error);
      }
    };

    fetchAdminData();
  }, []);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="bg-red-600 text-white p-6 -m-6 mb-6">
          <div className="flex justify-between items-center">
            <div className="text-xl font-bold flex items-center">
              <UserCheck className="w-6 h-6 mr-2" />
              Панель администратора
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="dashboard">Дашборд</TabsTrigger>
            <TabsTrigger value="users">Пользователи</TabsTrigger>
            <TabsTrigger value="orders">Заказы</TabsTrigger>
            <TabsTrigger value="tickets">Тикеты</TabsTrigger>
            <TabsTrigger value="payments">Платежи</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Всего пользователей</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalUsers || users.length}</div>
                  <p className="text-xs text-muted-foreground">зарегистрированных</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Заказы</CardTitle>
                  <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalOrders || orders.length}</div>
                  <p className="text-xs text-muted-foreground">всего заказов</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Выручка</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.revenue || "0"} BYN</div>
                  <p className="text-xs text-muted-foreground">общая выручка</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Открытые тикеты</CardTitle>
                  <Ticket className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.openTickets || tickets.length}</div>
                  <p className="text-xs text-muted-foreground">требуют внимания</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Системная информация</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Версия системы:</span>
                    <span>v1.0.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span>База данных:</span>
                    <span>PostgreSQL</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Время работы:</span>
                    <span>Активна</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Пользователи системы</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">{user.firstName} {user.lastName}</div>
                        <div className="text-sm text-gray-600">{user.email}</div>
                        {user.organizationName && (
                          <div className="text-sm text-gray-500">{user.organizationName}</div>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        {user.email === "admin@admin.by" && (
                          <Badge variant="destructive">Админ</Badge>
                        )}
                        <Badge variant="outline">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {users.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      Пользователей пока нет
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Все заказы</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">{order.orderNumber}</div>
                        <div className="text-sm text-gray-600">{order.serviceType}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <select 
                          value={order.status}
                          onChange={async (e) => {
                            try {
                              await fetch(`/api/admin/orders/${order.id}/status`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: e.target.value })
                              });
                              // Refresh orders
                              const ordersRes = await fetch('/api/admin/orders');
                              if (ordersRes.ok) {
                                const ordersData = await ordersRes.json();
                                setOrders(ordersData);
                              }
                            } catch (error) {
                              console.error('Error updating order status:', error);
                            }
                          }}
                          className="px-2 py-1 border rounded text-sm"
                        >
                          <option value="new">Новый</option>
                          <option value="in_progress">В работе</option>
                          <option value="completed">Выполнен</option>
                          <option value="cancelled">Отменен</option>
                        </select>
                        {order.totalAmount && (
                          <span className="font-medium">{order.totalAmount} BYN</span>
                        )}
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      Заказов пока нет
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tickets" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Тикеты поддержки</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tickets.map((ticket) => (
                    <div key={ticket.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">{ticket.ticketNumber}</div>
                        <div className="text-sm text-gray-600">{ticket.subject}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(ticket.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setSelectedTicket(ticket)}
                        >
                          Ответить
                        </Button>
                        <Badge 
                          variant={ticket.status === "closed" ? "outline" : "destructive"}
                        >
                          {ticket.status === "closed" ? "Закрыт" : "Открыт"}
                        </Badge>
                        <Badge variant="secondary">{ticket.priority}</Badge>
                      </div>
                    </div>
                  ))}
                  {tickets.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      Тикетов пока нет
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>История платежей</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {payments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">Платеж #{payment.id}</div>
                        <div className="text-sm text-gray-600">{payment.userEmail}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(payment.createdAt).toLocaleDateString()} в{' '}
                          {new Date(payment.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="default">
                          {payment.method === "card" ? "Карта" : "ЕРИП"}
                        </Badge>
                        <span className="font-bold text-green-600">+{payment.amount} BYN</span>
                      </div>
                    </div>
                  ))}
                  {payments.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      Платежей пока нет
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Ticket Response Modal */}
        {selectedTicket && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="font-bold text-lg mb-4">Ответ на тикет #{selectedTicket.ticketNumber}</h3>
              <div className="mb-4">
                <p className="text-sm text-gray-600">Тема: {selectedTicket.subject}</p>
                <p className="text-sm text-gray-600">От: {selectedTicket.userEmail}</p>
              </div>
              <textarea
                value={ticketResponse}
                onChange={(e) => setTicketResponse(e.target.value)}
                placeholder="Введите ответ..."
                className="w-full h-32 p-3 border rounded-lg mb-4"
              />
              <div className="flex space-x-2">
                <Button
                  onClick={async () => {
                    try {
                      await fetch(`/api/admin/tickets/${selectedTicket.id}/respond`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ message: ticketResponse })
                      });
                      setSelectedTicket(null);
                      setTicketResponse("");
                      // Refresh tickets
                      const ticketsRes = await fetch('/api/admin/support-tickets');
                      if (ticketsRes.ok) {
                        const ticketsData = await ticketsRes.json();
                        setTickets(ticketsData);
                      }
                    } catch (error) {
                      console.error('Error responding to ticket:', error);
                    }
                  }}
                  disabled={!ticketResponse.trim()}
                >
                  Отправить ответ
                </Button>
                <Button variant="outline" onClick={() => setSelectedTicket(null)}>
                  Отмена
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}