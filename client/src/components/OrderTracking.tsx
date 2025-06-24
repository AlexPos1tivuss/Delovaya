import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  X, 
  Search, 
  CheckCircle, 
  Clock, 
  Circle, 
  User, 
  Phone,
  MapPin,
  Calendar
} from "lucide-react";

interface OrderTrackingProps {
  onClose: () => void;
}

export default function OrderTracking({ onClose }: OrderTrackingProps) {
  const [orderNumber, setOrderNumber] = useState("");
  const [searchAttempted, setSearchAttempted] = useState(false);

  const { data: orderData, isLoading } = useQuery({
    queryKey: ["/api/orders", orderNumber],
    enabled: !!orderNumber && searchAttempted,
    retry: false,
  });

  const handleSearch = () => {
    if (!orderNumber.trim()) return;
    setSearchAttempted(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "processing":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
        return "bg-blue-100 text-blue-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Завершен";
      case "processing":
        return "В процессе";
      case "pending":
        return "Ожидает";
      case "cancelled":
        return "Отменен";
      default:
        return status;
    }
  };

  const renderStatusTimeline = () => {
    if (!orderData?.statusHistory) return null;

    const statuses = [
      { key: "pending", label: "Заявка принята", icon: CheckCircle },
      { key: "processing", label: "Техническое обследование", icon: CheckCircle },
      { key: "in_progress", label: "Прокладка кабеля", icon: Clock },
      { key: "configuration", label: "Настройка оборудования", icon: Circle },
      { key: "completed", label: "Завершение подключения", icon: Circle },
    ];

    const currentStatusIndex = statuses.findIndex(s => s.key === orderData.status);

    return (
      <div className="space-y-4">
        {statuses.map((status, index) => {
          const Icon = status.icon;
          const isCompleted = index <= currentStatusIndex;
          const isCurrent = index === currentStatusIndex;
          
          return (
            <div key={status.key} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-4 ${
                isCompleted 
                  ? "bg-green-500" 
                  : isCurrent 
                    ? "bg-yellow-500" 
                    : "bg-gray-300"
              }`}>
                <Icon className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <div className="font-medium">{status.label}</div>
                <div className="text-sm text-gray-600">
                  {isCompleted && orderData.statusHistory?.find(h => h.status === status.key)
                    ? new Date(orderData.statusHistory.find(h => h.status === status.key)?.createdAt).toLocaleString('ru-RU')
                    : isCurrent 
                      ? "В процессе"
                      : "Ожидается"
                  }
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="bg-primary text-white p-6 -m-6 mb-6">
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-bold">Отслеживание заявок</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-8">
          {/* Search Section */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="orderNumber">Номер заявки</Label>
              <div className="flex gap-4 mt-2">
                <Input
                  id="orderNumber"
                  placeholder="Введите номер заявки (например: DN-2024-001234)"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="flex-1"
                />
                <Button onClick={handleSearch} disabled={isLoading}>
                  <Search className="w-4 h-4 mr-2" />
                  {isLoading ? "Поиск..." : "Найти"}
                </Button>
              </div>
            </div>
          </div>

          {/* Order Results */}
          {searchAttempted && !isLoading && (
            <div>
              {orderData ? (
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">Заявка {orderData.orderNumber}</CardTitle>
                        <p className="text-gray-600 mt-1">
                          {orderData.serviceType === 'network_security' ? 'Защита сетевого периметра' :
                           orderData.serviceType === 'home_internet' ? 'Интернет в частный дом' :
                           orderData.serviceType === 'business_internet' ? 'Интернет для бизнеса' :
                           orderData.serviceType === 'student_internet' ? 'Интернет для студентов' :
                           orderData.serviceType === 'guest_wifi' ? 'Гостевой Wi-Fi' :
                           orderData.serviceType}
                        </p>
                      </div>
                      <Badge className={getStatusColor(orderData.status)}>
                        {getStatusText(orderData.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-6">
                    {/* Order Details */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3">Детали заказа</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                            <span>Создан: {new Date(orderData.createdAt).toLocaleDateString('ru-RU')}</span>
                          </div>
                          {orderData.estimatedCompletionDate && (
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-2 text-gray-500" />
                              <span>Ожидаемое завершение: {new Date(orderData.estimatedCompletionDate).toLocaleDateString('ru-RU')}</span>
                            </div>
                          )}
                          {orderData.totalAmount && (
                            <div className="flex items-center">
                              <span className="w-4 h-4 mr-2 text-gray-500">💰</span>
                              <span>Стоимость: {orderData.totalAmount} BYN</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Service Details */}
                      {orderData.details && (
                        <div>
                          <h4 className="font-semibold mb-3">Характеристики услуги</h4>
                          <div className="space-y-2 text-sm">
                            {Object.entries(orderData.details as Record<string, any>).map(([key, value]) => (
                              <div key={key} className="flex justify-between">
                                <span className="text-gray-600 capitalize">{key}:</span>
                                <span>{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Progress Timeline */}
                    <div>
                      <h4 className="font-semibold mb-4">Ход выполнения</h4>
                      {renderStatusTimeline()}
                    </div>

                    {/* Contact Information */}
                    <Card className="bg-blue-50 border-blue-200">
                      <CardContent className="p-4">
                        <div className="flex items-center mb-2">
                          <User className="w-4 h-4 text-blue-600 mr-2" />
                          <span className="font-medium text-blue-900">Ответственный менеджер</span>
                        </div>
                        <div className="text-sm text-blue-800">
                          <div className="flex items-center mb-1">
                            <span>Петров Петр Петрович</span>
                          </div>
                          <div className="flex items-center">
                            <Phone className="w-3 h-3 mr-1" />
                            <span>+375 29 123-45-67</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <div className="text-gray-500">
                      <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <h3 className="text-lg font-semibold mb-2">Заявка не найдена</h3>
                      <p>Проверьте правильность номера заявки и попробуйте снова.</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Example for demonstration */}
          {!searchAttempted && (
            <Card className="bg-gray-50">
              <CardContent className="p-6">
                <h4 className="font-semibold mb-2">Пример номера заявки</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Номера заявок имеют формат: DN-YYYY-XXXXXXXXX
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setOrderNumber("DN-2024-001234");
                    setSearchAttempted(true);
                  }}
                >
                  Попробовать пример: DN-2024-001234
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
