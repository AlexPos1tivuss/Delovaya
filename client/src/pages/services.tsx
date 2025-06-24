import { useState } from "react";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Shield, 
  Home, 
  Building, 
  GraduationCap, 
  Wifi,
  CheckCircle,
  ArrowRight
} from "lucide-react";
import ServiceOrder from "@/components/ServiceOrder";
import { useSimpleAuth } from "@/hooks/useSimpleAuth";

export default function ServicesPage() {
  const [showServiceOrder, setShowServiceOrder] = useState(false);
  const [selectedServiceForOrder, setSelectedServiceForOrder] = useState<string>("");
  const { isAuthenticated } = useSimpleAuth();

  const services = [
    {
      id: "network_security",
      name: "Защита сетевого периметра",
      description: "Комплексная защита корпоративной сети от внешних угроз",
      icon: Shield,
      features: [
        "Межсетевой экран нового поколения",
        "Защита от DDoS атак",
        "Контроль доступа к ресурсам",
        "Мониторинг сетевого трафика",
        "Защита от вирусов и вредоносного ПО"
      ],
      price: "от 200 BYN/месяц",
      color: "bg-red-500"
    },
    {
      id: "internet_home",
      name: "Интернет в частный дом",
      description: "Безлимитный интернет без обрывов для комфортного отдыха",
      icon: Home,
      features: [
        "Скорость до 1000 Мбит/с",
        "Стабильное подключение 24/7",
        "Техподдержка круглосуточно",
        "Бесплатная установка оборудования",
        "Безлимитный трафик"
      ],
      price: "от 35 BYN/месяц",
      color: "bg-green-500"
    },
    {
      id: "internet_business",
      name: "Интернет для бизнеса",
      description: "Надежный интернет для безотказной работы вашего бизнеса",
      icon: Building,
      features: [
        "Гарантированная скорость",
        "SLA 99.9% времени работы",
        "Выделенная линия",
        "Приоритетная техподдержка",
        "Статический IP-адрес"
      ],
      price: "от 80 BYN/месяц",
      color: "bg-primary"
    },
    {
      id: "internet_students",
      name: "Интернет для студентов",
      description: "Доступный скоростной интернет в твою общагу",
      icon: GraduationCap,
      features: [
        "Специальные тарифы для студентов",
        "Высокая скорость загрузки",
        "Безлимитный трафик",
        "Простое подключение",
        "Поддержка всех устройств"
      ],
      price: "от 20 BYN/месяц",
      color: "bg-blue-500"
    },
    {
      id: "guest_wifi",
      name: "Гостевой Wi-Fi",
      description: "Wi-Fi для посетителей вашего заведения и участников мероприятий",
      icon: Wifi,
      features: [
        "Простая авторизация гостей",
        "Контроль времени доступа",
        "Брендинг страницы входа",
        "Статистика использования",
        "Безопасное разделение сетей"
      ],
      price: "от 50 BYN/месяц",
      color: "bg-accent"
    }
  ];

  const handleOrderService = () => {
    if (isAuthenticated) {
      setShowServiceOrder(true);
    } else {
      // Handle login via simple auth system
      alert("Пожалуйста, войдите в систему для заказа услуг");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Hero Section */}
      <section className="gradient-bg py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6 animate-fade-in">
              Наши услуги
            </h1>
            <p className="text-xl mb-8 text-gray-100 max-w-3xl mx-auto animate-slide-up delay-100">
              Комплексные телекоммуникационные решения для дома, бизнеса и образования
            </p>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <Card 
                  key={service.id} 
                  className={`card-hover animate-slide-up delay-${(index + 1) * 100}`}
                >
                  <CardContent className="p-8">
                    <div className="flex items-start justify-between mb-6">
                      <div className={`w-16 h-16 ${service.color} rounded-lg flex items-center justify-center`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">{service.price}</div>
                      </div>
                    </div>
                    
                    <h3 className="text-2xl font-bold text-secondary mb-4">{service.name}</h3>
                    <p className="text-gray-600 mb-6">{service.description}</p>
                    
                    <div className="space-y-3 mb-8">
                      {service.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center">
                          <CheckCircle className="w-5 h-5 text-primary mr-3 flex-shrink-0" />
                          <span className="text-gray-700">{feature}</span>
                        </div>
                      ))}
                    </div>
                    
                    <Button 
                      className="w-full"
                      onClick={() => {
                        setSelectedServiceForOrder(service.id);
                        setShowServiceOrder(true);
                      }}
                    >
                      Заказать услугу
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-secondary py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            Нужна консультация?
          </h2>
          <p className="text-xl text-gray-200 mb-8">
            Наши специалисты помогут выбрать оптимальное решение для ваших задач
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90"
              onClick={handleOrderService}
            >
              Заказать консультацию
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-white text-white hover:bg-white hover:text-secondary"
            >
              Связаться с нами
            </Button>
          </div>
        </div>
      </section>

      {/* Service Order Modal */}
      {showServiceOrder && (
        <ServiceOrder 
          onClose={() => {
            setShowServiceOrder(false);
            setSelectedServiceForOrder("");
          }} 
          selectedService={selectedServiceForOrder}
        />
      )}
    </div>
  );
}