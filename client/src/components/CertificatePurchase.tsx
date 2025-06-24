import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ShieldCheck, X, CreditCard } from "lucide-react";

interface CertificatePurchaseProps {
  onClose: () => void;
}

export default function CertificatePurchase({ onClose }: CertificatePurchaseProps) {
  const [selectedCertificate, setSelectedCertificate] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    certificateType: "",
    organizationName: "",
    unp: "",
    contactPerson: "",
    phone: "",
    email: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const purchaseMutation = useMutation({
    mutationFn: async (purchaseData: any) => {
      return await apiRequest("POST", "/api/certificates/purchase", purchaseData);
    },
    onSuccess: () => {
      toast({
        title: "Заявка отправлена",
        description: "Сертификат будет выпущен в течение 3 рабочих дней.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/certificates"] });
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

  const certificates = [
    {
      id: "ssl",
      name: "SSL сертификат",
      description: "Защита веб-сайтов и HTTPS-соединений",
      price: "150 BYN",
      validity: "1 год",
      features: ["256-битное шифрование", "Доверие браузеров", "Техподдержка"]
    },
    {
      id: "firewall_cert",
      name: "Сертификат межсетевого экрана",
      description: "Аутентификация для корпоративных firewall",
      price: "300 BYN",
      validity: "2 года",
      features: ["Корпоративная защита", "VPN-туннели", "Централизованное управление"]
    },
    {
      id: "network_security",
      name: "Сертификат сетевой безопасности",
      description: "Комплексная защита корпоративной сети",
      price: "500 BYN",
      validity: "3 года",
      features: ["Мониторинг трафика", "Защита от DDoS", "Анализ угроз"]
    },
    {
      id: "wifi_cert",
      name: "Сертификат Wi-Fi безопасности",
      description: "WPA3 Enterprise сертификация",
      price: "200 BYN",
      validity: "2 года",
      features: ["WPA3 Enterprise", "RADIUS аутентификация", "Гостевые сети"]
    },
    {
      id: "vpn_cert",
      name: "VPN сертификат",
      description: "Безопасные удаленные подключения",
      price: "250 BYN",
      validity: "2 года",
      features: ["IPSec туннели", "SSL VPN", "Многофакторная аутентификация"]
    }
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedCertificate) {
      toast({
        title: "Ошибка",
        description: "Выберите тип сертификата",
        variant: "destructive",
      });
      return;
    }

    const certificate = certificates.find(c => c.id === selectedCertificate);
    purchaseMutation.mutate({
      ...formData,
      certificateType: selectedCertificate,
      price: certificate?.price,
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="bg-secondary text-white p-6 -m-6 mb-6">
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-bold">Покупка сертификатов</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {!selectedCertificate ? (
            <>
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-secondary mb-4">Выберите тип сертификата</h3>
                <p className="text-gray-600">Надежные решения для защиты вашей сетевой инфраструктуры</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {certificates.map((cert) => (
                  <Card 
                    key={cert.id} 
                    className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-primary"
                    onClick={() => setSelectedCertificate(cert.id)}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <ShieldCheck className="w-8 h-8 text-secondary" />
                        <Badge variant="secondary">{cert.validity}</Badge>
                      </div>
                      <CardTitle className="text-lg">{cert.name}</CardTitle>
                      <p className="text-sm text-gray-600">{cert.description}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="text-2xl font-bold text-primary">{cert.price}</div>
                        <ul className="space-y-2">
                          {cert.features.map((feature, index) => (
                            <li key={index} className="flex items-center text-sm">
                              <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                              {feature}
                            </li>
                          ))}
                        </ul>
                        <Button className="w-full">
                          Выбрать
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          ) : (
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Selected Certificate Info */}
              <div>
                <h3 className="text-xl font-bold text-secondary mb-4">Выбранный сертификат</h3>
                {(() => {
                  const cert = certificates.find(c => c.id === selectedCertificate);
                  return cert ? (
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center">
                            <ShieldCheck className="w-6 h-6 text-secondary mr-2" />
                            {cert.name}
                          </CardTitle>
                          <Badge variant="secondary">{cert.validity}</Badge>
                        </div>
                        <p className="text-gray-600">{cert.description}</p>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="text-2xl font-bold text-primary">{cert.price}</div>
                          <ul className="space-y-2">
                            {cert.features.map((feature, index) => (
                              <li key={index} className="flex items-center text-sm">
                                <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
                                {feature}
                              </li>
                            ))}
                          </ul>
                          <Button 
                            variant="outline" 
                            onClick={() => setSelectedCertificate(null)}
                            className="w-full"
                          >
                            Выбрать другой
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ) : null;
                })()}
              </div>

              {/* Purchase Form */}
              <div>
                <h3 className="text-xl font-bold text-secondary mb-4">Информация для выпуска</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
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
                      placeholder="+375 29 123-45-67"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="email@company.by"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      required
                    />
                  </div>

                  <div className="flex justify-end space-x-4 pt-4">
                    <Button type="button" variant="outline" onClick={onClose}>
                      Отмена
                    </Button>
                    <Button
                      type="submit"
                      disabled={purchaseMutation.isPending}
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      {purchaseMutation.isPending ? "Оформление..." : "Оформить сертификат"}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}