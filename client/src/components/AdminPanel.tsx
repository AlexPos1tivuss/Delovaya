import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  X, 
  Users, 
  ShoppingCart, 
  MessageSquare,
  BarChart3,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle,
  Send
} from "lucide-react";

interface AdminPanelProps {
  onClose: () => void;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: analytics } = useQuery({
    queryKey: ["/api/admin/analytics"],
  });

  const { data: orders } = useQuery({
    queryKey: ["/api/admin/orders"],
  });

  const { data: users } = useQuery({
    queryKey: ["/api/admin/users"],
  });

  const { data: supportTickets } = useQuery({
    queryKey: ["/api/admin/support-tickets"],
  });

  const updateOrderMutation = useMutation({
    mutationFn: ({ orderId, status, comment }: { orderId: number; status: string; comment?: string }) =>
      apiRequest("PUT", `/api/orders/${orderId}/status`, { status, comment }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      toast({
        title: "Статус заказа обновлен",
        description: "Изменения сохранены успешно",
      });
    },
  });

  const replyToTicketMutation = useMutation({
    mutationFn: ({ ticketId, message }: { ticketId: number; message: string }) =>
      apiRequest("POST", `/api/support-tickets/${ticketId}/reply`, { message, isAdmin: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support-tickets"] });
      setReplyMessage("");
      toast({
        title: "Ответ отправлен",
        description: "Клиент получит уведомление о вашем ответе",
      });
    },
  });

  const handleOrderStatusChange = (orderId: number, status: string) => {
    const comment = prompt("Комментарий к изменению статуса (необязательно):");
    updateOrderMutation.mutate({ orderId, status, comment: comment || undefined });
  };

  const handleReplyToTicket = () => {
    if (!selectedTicket || !replyMessage.trim()) return;
    replyToTicketMutation.mutate({ 
      ticketId: selectedTicket.id, 
      message: replyMessage.trim() 
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "processing": return "bg-blue-100 text-blue-800";
      case "completed": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-hidden">
        <DialogHeader className="bg-secondary text-white p-6 -m-6 mb-6">
          <div className="flex justify-between items-center">
            <DialogTitle className="text-xl font-bold flex items-center">
              <BarChart3 className="w-6 h-6 mr-2" />
              Панель администратора
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <Tabs defaultValue="analytics" className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="analytics">Аналитика</TabsTrigger>
            <TabsTrigger value="orders">Заказы</TabsTrigger>
            <TabsTrigger value="users">Пользователи</TabsTrigger>
            <TabsTrigger value="support">Поддержка</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto mt-4">
            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Всего клиентов</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics?.totalClients || 0}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Активные заказы</CardTitle>
                    <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics?.activeOrders || 0}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Выручка (BYN)</CardTitle>
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics?.revenue || 0}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Открытые тикеты</CardTitle>
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics?.openTickets || 0}</div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="orders" className="space-y-4">
              <div className="space-y-4">
                {orders?.map((order: any) => (
                  <Card key={order.id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-3">
                            <h3 className="font-semibold">{order.orderNumber}</h3>
                            <Badge className={getStatusColor(order.status)}>
                              {order.status === "pending" && "Ожидает"}
                              {order.status === "processing" && "Обработка"}
                              {order.status === "completed" && "Завершен"}
                              {order.status === "cancelled" && "Отменен"}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">Услуга: {order.serviceType}</p>
                          <p className="text-sm text-gray-600">Пользователь: {order.userId}</p>
                          <p className="text-sm text-gray-500">Создан: {new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex space-x-2">
                          {order.status === "pending" && (
                            <Button 
                              size="sm" 
                              onClick={() => handleOrderStatusChange(order.id, "processing")}
                            >
                              Принять в работу
                            </Button>
                          )}
                          {order.status === "processing" && (
                            <>
                              <Button 
                                size="sm" 
                                onClick={() => handleOrderStatusChange(order.id, "completed")}
                                variant="default"
                              >
                                Завершить
                              </Button>
                              <Button 
                                size="sm" 
                                onClick={() => handleOrderStatusChange(order.id, "cancelled")}
                                variant="destructive"
                              >
                                Отменить
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="users" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {users?.map((user: any) => (
                  <Card key={user.id}>
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <h3 className="font-semibold">{user.firstName} {user.lastName}</h3>
                        <p className="text-sm text-gray-600">{user.email}</p>
                        <p className="text-sm text-gray-500">
                          Регистрация: {new Date(user.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="support" className="space-y-4">
              {!selectedTicket ? (
                <div className="space-y-4">
                  {supportTickets?.map((ticket: any) => (
                    <Card key={ticket.id} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="p-6" onClick={() => setSelectedTicket(ticket)}>
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <div className="flex items-center space-x-3">
                              <h3 className="font-semibold">{ticket.subject}</h3>
                              <Badge variant={ticket.status === "open" ? "destructive" : "secondary"}>
                                {ticket.status === "open" ? "Открыт" : "Закрыт"}
                              </Badge>
                              {ticket.priority === "high" && (
                                <Badge variant="destructive">Высокий приоритет</Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2">{ticket.description}</p>
                            <p className="text-sm text-gray-500">
                              От: {ticket.userId} • {new Date(ticket.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4 mr-2" />
                            Просмотреть
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <Button 
                      variant="outline" 
                      onClick={() => setSelectedTicket(null)}
                    >
                      ← Назад к тикетам
                    </Button>
                    <Badge variant={selectedTicket.status === "open" ? "destructive" : "secondary"}>
                      {selectedTicket.status === "open" ? "Открыт" : "Закрыт"}
                    </Badge>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle>{selectedTicket.subject}</CardTitle>
                      <p className="text-sm text-gray-600">
                        От: {selectedTicket.userId} • {new Date(selectedTicket.createdAt).toLocaleDateString()}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <p className="whitespace-pre-wrap">{selectedTicket.description}</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Ответить на обращение</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="reply">Ваш ответ</Label>
                        <Textarea
                          id="reply"
                          value={replyMessage}
                          onChange={(e) => setReplyMessage(e.target.value)}
                          placeholder="Введите ответ клиенту..."
                          rows={4}
                        />
                      </div>
                      <Button 
                        onClick={handleReplyToTicket}
                        disabled={!replyMessage.trim() || replyToTicketMutation.isPending}
                      >
                        <Send className="w-4 h-4 mr-2" />
                        Отправить ответ
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}