import { useState } from "react";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle,
  ArrowRight,
  Users,
  Globe,
  Shield
} from "lucide-react";
import ServiceOrder from "@/components/ServiceOrder";
import { useSimpleAuth } from "@/hooks/useSimpleAuth";
import eurooptLogo from "@assets/e1a98cd39a7902b93fa69f5b63dc3a85_1750779255477.png";
import pizzaTempoLogo from "@assets/xFdph2nevJZ0oOvhUwK2_1750779274410.png";
import priorbankLogo from "@assets/prior_1750779295008.png";
import gippoLogo from "@assets/gippo-logo_1750779300155.png";

export default function SolutionsPage() {
  const [showServiceOrder, setShowServiceOrder] = useState(false);
  const { isAuthenticated } = useSimpleAuth();

  const solutions = [
    {
      id: "euroopt",
      client: "Евроопт",
      type: "Сеть продуктовых магазинов",
      logo: eurooptLogo,
      description: "Комплексное IT-решение для крупнейшей розничной сети Беларуси",
      challenge: "Объединение 700+ магазинов в единую сеть с централизованным управлением",
      solution: [
        "Построена корпоративная сеть связи между всеми точками",
        "Организованы выделенные каналы связи для POS-терминалов",
        "Внедрена система видеонаблюдения с удаленным доступом",
        "Настроен гостевой Wi-Fi для покупателей"
      ],
      results: [
        "99.9% доступность сети",
        "Сокращение времени обработки платежей на 40%",
        "Централизованное управление IT-инфраструктурой",
        "Повышение лояльности клиентов благодаря бесплатному Wi-Fi"
      ],
      services: ["Корпоративные сети", "Интернет для бизнеса", "Гостевой Wi-Fi"],
      color: "bg-green-500"
    },
    {
      id: "pizza_tempo",
      client: "Пицца Темпо",
      type: "Сеть ресторанов",
      logo: pizzaTempoLogo,
      description: "Цифровизация сети пиццерий с системой онлайн-заказов",
      challenge: "Необходимость быстрой и стабильной связи для обработки онлайн-заказов",
      solution: [
        "Подключен высокоскоростной интернет во всех точках",
        "Настроена система IP-телефонии для приема заказов",
        "Организован гостевой Wi-Fi с брендированной страницей входа",
        "Внедрена защита сетевого периметра"
      ],
      results: [
        "Увеличение онлайн-заказов на 60%",
        "Сокращение времени обработки заказов",
        "Улучшение качества связи с клиентами",
        "Защита от кибератак и утечек данных"
      ],
      services: ["Интернет для бизнеса", "IP-телефония", "Защита сетевого периметра"],
      color: "bg-orange-500"
    },
    {
      id: "priorbank",
      client: "Приорбанк",
      type: "Банковская сфера",
      logo: priorbankLogo,
      description: "Критически важная IT-инфраструктура для банковских операций",
      challenge: "Максимальная надежность и безопасность банковских операций",
      solution: [
        "Построены резервированные каналы связи",
        "Внедрена многоуровневая система защиты",
        "Организована система электронного документооборота",
        "Настроено резервное копирование данных"
      ],
      results: [
        "100% доступность критических систем",
        "Соответствие всем требованиям НБ РБ",
        "Защита от финансовых киберугроз",
        "Ускорение банковских операций"
      ],
      services: ["Корпоративные сети", "Защита сетевого периметра", "Электронная подпись"],
      color: "bg-blue-600"
    },
    {
      id: "hippo",
      client: "Гиппо",
      type: "Сеть гипермаркетов",
      logo: gippoLogo,
      description: "Масштабируемое решение для сети крупных торговых центров",
      challenge: "Обеспечение стабильной работы касс и систем управления в крупных ТЦ",
      solution: [
        "Проложены оптоволоконные линии во все гипермаркеты",
        "Организована система Wi-Fi для посетителей",
        "Внедрена IP-телефония для внутренней связи",
        "Настроена система видеонаблюдения"
      ],
      results: [
        "Стабильная работа 500+ касс одновременно",
        "Покрытие Wi-Fi 100% торговых площадей",
        "Сокращение очередей благодаря быстрой работе касс",
        "Повышение безопасности торговых центров"
      ],
      services: ["ВОЛС", "Гостевой Wi-Fi", "IP-телефония"],
      color: "bg-purple-500"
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
              Готовые решения
            </h1>
            <p className="text-xl mb-8 text-gray-100 max-w-3xl mx-auto animate-slide-up delay-100">
              Успешно реализованные проекты для ведущих компаний Беларуси
            </p>
          </div>
        </div>
      </section>

      {/* Solutions Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-12">
            {solutions.map((solution, index) => {
              return (
                <Card 
                  key={solution.id} 
                  className={`overflow-hidden animate-slide-up delay-${(index + 1) * 100}`}
                >
                  <CardContent className="p-0">
                    <div className="grid lg:grid-cols-2 gap-0">
                      {/* Left Side - Company Info */}
                      <div className="p-8 bg-white">
                        <div className="flex items-center mb-6">
                          <div className="w-16 h-16 bg-white shadow-lg rounded-lg flex items-center justify-center mr-4">
                            <img 
                              src={solution.logo} 
                              alt={`${solution.client} logo`} 
                              className="w-12 h-12 object-contain"
                            />
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold text-secondary">{solution.client}</h3>
                            <p className="text-gray-600">{solution.type}</p>
                          </div>
                        </div>
                        
                        <p className="text-gray-700 mb-6">{solution.description}</p>
                        
                        <div className="mb-6">
                          <h4 className="font-semibold text-secondary mb-3">Задача:</h4>
                          <p className="text-gray-600">{solution.challenge}</p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {solution.services.map((service, idx) => (
                            <Badge key={idx} variant="outline" className="border-primary text-primary">
                              {service}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Right Side - Solution Details */}
                      <div className="p-8 bg-gray-50">
                        <div className="mb-6">
                          <h4 className="font-semibold text-secondary mb-4 flex items-center">
                            <Globe className="w-5 h-5 mr-2" />
                            Решение:
                          </h4>
                          <div className="space-y-3">
                            {solution.solution.map((item, idx) => (
                              <div key={idx} className="flex items-start">
                                <CheckCircle className="w-5 h-5 text-primary mr-3 flex-shrink-0 mt-0.5" />
                                <span className="text-gray-700">{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mb-6">
                          <h4 className="font-semibold text-secondary mb-4 flex items-center">
                            <Users className="w-5 h-5 mr-2" />
                            Результат:
                          </h4>
                          <div className="space-y-3">
                            {solution.results.map((result, idx) => (
                              <div key={idx} className="flex items-start">
                                <ArrowRight className="w-5 h-5 text-accent mr-3 flex-shrink-0 mt-0.5" />
                                <span className="text-gray-700">{result}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <Button 
                          className="w-full"
                          onClick={handleOrderService}
                        >
                          Получить подобное решение
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-secondary py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              Наши достижения
            </h2>
            <p className="text-xl text-gray-200">
              Цифры, которые говорят сами за себя
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center text-white">
              <div className="text-4xl font-bold mb-2">1000+</div>
              <div className="text-gray-300">Подключенных объектов</div>
            </div>
            <div className="text-center text-white">
              <div className="text-4xl font-bold mb-2">99.9%</div>
              <div className="text-gray-300">Время безотказной работы</div>
            </div>
            <div className="text-center text-white">
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-gray-300">Техническая поддержка</div>
            </div>
            <div className="text-center text-white">
              <div className="text-4xl font-bold mb-2">15+</div>
              <div className="text-gray-300">Лет на рынке</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-secondary mb-6">
            Готовы реализовать ваш проект?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Получите персональное предложение от наших экспертов
          </p>
          <Button 
            size="lg" 
            onClick={handleOrderService}
            className="bg-primary hover:bg-primary/90"
          >
            Обсудить проект
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </section>

      {/* Service Order Modal */}
      {showServiceOrder && (
        <ServiceOrder onClose={() => setShowServiceOrder(false)} />
      )}
    </div>
  );
}