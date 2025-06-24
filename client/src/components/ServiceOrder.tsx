import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Wifi, ShieldCheck, Network, Phone, X } from "lucide-react";

interface ServiceOrderProps {
  onClose: () => void;
  selectedService?: string;
}

export default function ServiceOrder({ onClose, selectedService: preSelectedService }: ServiceOrderProps) {
  const [currentStep, setCurrentStep] = useState(preSelectedService ? 2 : 1);
  const [selectedService, setSelectedService] = useState<string>(preSelectedService || "");
  const [formData, setFormData] = useState({
    organizationName: "",
    unp: "",
    contactPerson: "",
    phone: "",
    address: "",
    serviceType: preSelectedService || "",
    details: {} as Record<string, any>,
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      return await apiRequest("POST", "/api/orders", orderData);
    },
    onSuccess: () => {
      toast({
        title: "Заявка отправлена",
        description: "Менеджер свяжется с вами в течение рабочего дня.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Ошибка",
        description: "Не удалось отправить заявку. Попробуйте снова.",
        variant: "destructive",
      });
    },
  });

  const services = [
    {
      id: "network_security",
      name: "Защита сетевого периметра",
      description: "Комплексная защита корпоративной сети",
      icon: ShieldCheck,
      color: "bg-secondary",
      details: "Полный комплекс услуг по защите периметра",
    },
    {
      id: "home_internet",
      name: "Интернет в частный дом",
      description: "Высокоскоростной интернет для дома",
      icon: Wifi,
      color: "bg-primary",
      details: "Подключение частных домов и коттеджей",
    },
    {
      id: "business_internet",
      name: "Интернет для бизнеса",
      description: "Корпоративные интернет-решения",
      icon: Network,
      color: "bg-primary",
      details: "Надежные решения для компаний",
    },
    {
      id: "student_internet",
      name: "Интернет для студентов",
      description: "Специальные тарифы для студентов",
      icon: Wifi,
      color: "bg-accent",
      details: "Льготные условия для студентов",
    },
    {
      id: "guest_wifi",
      name: "Гостевой Wi-Fi",
      description: "Wi-Fi для гостей и посетителей",
      icon: Wifi,
      color: "bg-primary",
      details: "Безопасный доступ для посетителей",
    },
  ];

  const handleServiceSelect = (serviceId: string) => {
    setSelectedService(serviceId);
    setFormData(prev => ({ ...prev, serviceType: serviceId }));
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDetailChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      details: { ...prev.details, [field]: value }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedService) {
      toast({
        title: "Ошибка",
        description: "Выберите услугу",
        variant: "destructive",
      });
      return;
    }

    createOrderMutation.mutate({
      ...formData,
      totalAmount: "0.00", // Will be calculated on backend
    });
  };

  const renderServiceSpecificFields = () => {
    if (!selectedService) return null;

    switch (selectedService) {








      default:
        return null;
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="bg-primary text-white p-6 -m-6 mb-6">
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-bold">Заказ услуг</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-8">
          {/* Service Selection */}
          <div>
            <h3 className="text-xl font-semibold text-secondary mb-4">Выберите услугу</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <Card
                    key={service.id}
                    className={`cursor-pointer transition-colors ${
                      selectedService === service.id
                        ? "border-primary bg-primary/5"
                        : "hover:border-primary/50"
                    }`}
                    onClick={() => handleServiceSelect(service.id)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center mb-4">
                        <div className={`w-10 h-10 ${service.color} rounded-lg flex items-center justify-center mr-3`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <h4 className="text-lg font-semibold">{service.name}</h4>
                      </div>
                      <p className="text-gray-600 mb-4">{service.description}</p>
                      <div className="text-sm text-gray-500 whitespace-pre-line">
                        {service.details}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Order Form */}
          {selectedService && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <h3 className="text-xl font-semibold text-secondary">Информация о заказе</h3>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="organizationName">Название организации</Label>
                  <Input
                    id="organizationName"
                    placeholder="ООО 'Компания'"
                    value={formData.organizationName}
                    onChange={(e) => handleInputChange("organizationName", e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="unp">УНП</Label>
                  <Input
                    id="unp"
                    placeholder="123456789"
                    value={formData.unp}
                    onChange={(e) => handleInputChange("unp", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="contactPerson">Контактное лицо</Label>
                  <Input
                    id="contactPerson"
                    placeholder="Иванов Иван Иванович"
                    value={formData.contactPerson}
                    onChange={(e) => handleInputChange("contactPerson", e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Телефон</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+375 29 123-45-67"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Адрес подключения</Label>
                <Textarea
                  id="address"
                  placeholder="г. Минск, ул. Примерная, д. 1, офис 101"
                  value={formData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  required
                />
              </div>

              {/* Service-specific fields */}
              <div>
                {renderServiceSpecificFields()}
              </div>

              <div className="flex justify-end space-x-4">
                <Button type="button" variant="outline" onClick={onClose}>
                  Отмена
                </Button>
                <Button
                  type="submit"
                  disabled={createOrderMutation.isPending}
                >
                  {createOrderMutation.isPending ? "Отправка..." : "Отправить заявку"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
