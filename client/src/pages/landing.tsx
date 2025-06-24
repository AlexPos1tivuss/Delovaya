import { useState } from "react";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Network, 
  Wifi, 
  Phone, 
  ShieldCheck, 
  CheckCircle,
  BarChart3,
  Users,
  CreditCard,
  TrendingUp
} from "lucide-react";
import ServiceOrder from "@/components/ServiceOrder";
import KnowledgeBase from "@/components/KnowledgeBase";
import OrderTracking from "@/components/OrderTracking";

export default function Landing() {
  const [showServiceOrder, setShowServiceOrder] = useState(false);
  const [showKnowledgeBase, setShowKnowledgeBase] = useState(false);
  const [showOrderTracking, setShowOrderTracking] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Hero Section */}
      <section className="gradient-bg py-20 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-white">
              <h1 className="text-4xl lg:text-6xl font-bold mb-6 animate-slide-up">
                Интернет для бизнеса<br />
                <span className="text-blue-300">нового поколения</span>
              </h1>
              <p className="text-xl mb-8 text-gray-100 animate-slide-up delay-100">
                Инфраструктурные решения в области связи под ключ. Проектируем и строим 
                корпоративные сети, организуем IP-телефонию и Wi-Fi.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 animate-slide-up delay-200">
                <Button 
                  size="lg" 
                  className="bg-white text-primary hover:bg-gray-100"
                  onClick={() => window.location.href = "/api/login"}
                >
                  Личный кабинет
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-white text-white hover:bg-white hover:text-primary"
                  onClick={() => setShowServiceOrder(true)}
                >
                  Заказать услугу
                </Button>
              </div>
            </div>
            <div className="animate-slide-up delay-300">
              <img 
                src="https://images.unsplash.com/photo-1577495508048-b635879837f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                alt="Современный офисный центр в Минске" 
                className="rounded-xl shadow-2xl w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-secondary mb-4">
              Наши услуги
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Комплексные решения для развития вашего бизнеса
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="card-hover cursor-pointer" onClick={() => setShowServiceOrder(true)}>
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mb-6">
                  <Wifi className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-secondary mb-3">Интернет</h3>
                <p className="text-gray-600 mb-4">
                  Высокоскоростной доступ в интернет для бизнеса
                </p>
                <span className="text-primary font-semibold hover:text-primary/80">
                  Подробнее →
                </span>
              </CardContent>
            </Card>

            <Card className="card-hover cursor-pointer" onClick={() => setShowServiceOrder(true)}>
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center mb-6">
                  <Network className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-secondary mb-3">Корпоративные сети</h3>
                <p className="text-gray-600 mb-4">
                  Проектирование и строительство сетей связи
                </p>
                <span className="text-primary font-semibold hover:text-primary/80">
                  Подробнее →
                </span>
              </CardContent>
            </Card>

            <Card className="card-hover cursor-pointer" onClick={() => setShowServiceOrder(true)}>
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center mb-6">
                  <Phone className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-secondary mb-3">IP-телефония</h3>
                <p className="text-gray-600 mb-4">
                  Современные решения для корпоративной связи
                </p>
                <span className="text-primary font-semibold hover:text-primary/80">
                  Подробнее →
                </span>
              </CardContent>
            </Card>

            <Card className="card-hover cursor-pointer" onClick={() => setShowServiceOrder(true)}>
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mb-6">
                  <ShieldCheck className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-secondary mb-3">Электронная подпись</h3>
                <p className="text-gray-600 mb-4">
                  Сертификаты для торгов, отчетности, ГИС ЖКХ
                </p>
                <span className="text-primary font-semibold hover:text-primary/80">
                  Подробнее →
                </span>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Free WiFi Section */}
      <section className="py-20 gradient-accent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <img 
                src="https://images.unsplash.com/photo-1606868306217-dbf5046868d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                alt="Современные Wi-Fi технологии" 
                className="rounded-xl shadow-2xl w-full h-auto"
              />
            </div>
            <div className="text-white">
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">Free Wi-Fi Minsk</h2>
              <p className="text-xl mb-8 text-gray-100">
                Стремимся улучшить городскую среду с помощью бесплатного Wi-Fi. 
                Общественные зоны доступа по всему Минску.
              </p>
              <div className="space-y-4 mb-8">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 mr-3" />
                  <span>Более 200 точек доступа</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 mr-3" />
                  <span>Высокая скорость подключения</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 mr-3" />
                  <span>Безопасное соединение</span>
                </div>
              </div>
              <Button 
                className="bg-white text-primary hover:bg-gray-100"
                onClick={() => window.location.href = "/api/login"}
              >
                Личный кабинет
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-secondary mb-4">
              Наши достижения
            </h2>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">2,500+</div>
              <div className="text-gray-600">Довольных клиентов</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-accent mb-2">5,000+</div>
              <div className="text-gray-600">Реализованных проектов</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-secondary mb-2">99.9%</div>
              <div className="text-gray-600">Время безотказной работы</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">15+</div>
              <div className="text-gray-600">Лет опыта</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mr-3">
                  <Network className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">Деловая сеть</span>
              </div>
              <p className="text-gray-300 mb-4">
                Интернет-оператор для бизнеса. Инфраструктурные решения в области связи под ключ.
              </p>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Услуги</h4>
              <ul className="space-y-2 text-gray-300">
                <li><button onClick={() => setShowServiceOrder(true)} className="hover:text-white">Интернет для бизнеса</button></li>
                <li><button onClick={() => setShowServiceOrder(true)} className="hover:text-white">Корпоративные сети</button></li>
                <li><button onClick={() => setShowServiceOrder(true)} className="hover:text-white">IP-телефония</button></li>
                <li><button onClick={() => setShowServiceOrder(true)} className="hover:text-white">Электронная подпись</button></li>
                <li><span className="hover:text-white cursor-pointer">Free Wi-Fi Minsk</span></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Поддержка</h4>
              <ul className="space-y-2 text-gray-300">
                <li><button onClick={() => setShowKnowledgeBase(true)} className="hover:text-white">База знаний</button></li>
                <li><button onClick={() => setShowOrderTracking(true)} className="hover:text-white">Статус заявки</button></li>
                <li><span className="hover:text-white cursor-pointer">Техподдержка</span></li>
                <li><span className="hover:text-white cursor-pointer">Контакты</span></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Контакты</h4>
              <div className="space-y-2 text-gray-300">
                <div className="flex items-center">
                  <Phone className="w-4 h-4 mr-2" />
                  <span>+375 17 203-01-01</span>
                </div>
                <div className="flex items-center">
                  <span className="w-4 h-4 mr-2">✉️</span>
                  <span>info@delovaya-set.by</span>
                </div>
                <div className="flex items-start">
                  <span className="w-4 h-4 mr-2 mt-1">📍</span>
                  <div>
                    <div>220004, Республика Беларусь</div>
                    <div>г. Минск, ул. К. Цеткин, 51, 6 этаж</div>
                    <div>ст. метро Фрунзенская</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-600 pt-8 flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-300 mb-4 md:mb-0">
              © 2024 Деловая сеть. Все права защищены.
            </div>
            <div className="flex space-x-6 text-sm text-gray-300">
              <span className="hover:text-white cursor-pointer">Политика конфиденциальности</span>
              <span className="hover:text-white cursor-pointer">Условия использования</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {showServiceOrder && (
        <ServiceOrder onClose={() => setShowServiceOrder(false)} />
      )}
      
      {showKnowledgeBase && (
        <KnowledgeBase onClose={() => setShowKnowledgeBase(false)} />
      )}
      
      {showOrderTracking && (
        <OrderTracking onClose={() => setShowOrderTracking(false)} />
      )}
    </div>
  );
}

interface DocumentModalProps {
  documentType: string;
  onClose: () => void;
}

function DocumentModal({ documentType, onClose }: DocumentModalProps) {
  const privacyPolicy = `
ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ
ОАО "Деловая сеть"

Действует с 1 января 2025 года

1. ОБЩИЕ ПОЛОЖЕНИЯ

1.1. Настоящая Политика конфиденциальности определяет принципы и порядок обработки персональных данных пользователей услуг ОАО "Деловая сеть".

1.2. Компания обязуется соблюдать права и свободы физических лиц при обработке их персональных данных, включая защиту прав на неприкосновенность частной жизни.

[... полный текст политики конфиденциальности ...]

© 2025 ОАО "Деловая сеть". Все права защищены.
  `;

  const termsOfUse = `
УСЛОВИЯ ИСПОЛЬЗОВАНИЯ УСЛУГ
ОАО "Деловая сеть"

Действуют с 1 января 2025 года

1. ОБЩИЕ ПОЛОЖЕНИЯ

1.1. Настоящие Условия использования регулируют отношения между ОАО "Деловая сеть" и пользователями при предоставлении телекоммуникационных услуг.

[... полный текст условий использования ...]

© 2025 ОАО "Деловая сеть". Все права защищены.
  `;

  const content = documentType === 'privacy' ? privacyPolicy : termsOfUse;
  const title = documentType === 'privacy' ? 'Политика конфиденциальности' : 'Условия использования';

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <div className="flex justify-between items-center p-6 bg-primary text-white -m-6 mb-6">
          <h2 className="text-xl font-bold flex items-center">
            <FileText className="w-6 h-6 mr-2" />
            {title}
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <ScrollArea className="h-96">
          <div className="whitespace-pre-wrap text-sm leading-relaxed pr-4">
            {content}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
