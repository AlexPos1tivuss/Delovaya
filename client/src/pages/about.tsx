import Navigation from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Network, 
  Wifi, 
  Shield, 
  Home, 
  Building, 
  CheckCircle,
  Users,
  Award,
  Target
} from "lucide-react";

export default function AboutPage() {
  const services = [
    {
      icon: Shield,
      title: "Межсетевой экран нового поколения",
      description: "Современная защита корпоративной сети от внешних угроз"
    },
    {
      icon: Wifi,
      title: "Гостевой Wi-Fi",
      description: "Для посетителей вашего заведения и участников ваших мероприятий"
    },
    {
      icon: Network,
      title: "Скоростной интернет по выделенной линии",
      description: "Надежное подключение для критически важных бизнес-процессов"
    },
    {
      icon: Building,
      title: "Доступный скоростной Интернет в твоей общаге",
      description: "Специальные тарифы для студентов"
    },
    {
      icon: Building,
      title: "Надежный Интернет для безотказной работы вашего бизнеса",
      description: "Гарантированная стабильность и техподдержка 24/7"
    },
    {
      icon: Home,
      title: "Безлимитный Интернет без обрывов для комфортного отдыха",
      description: "Домашний интернет высокого качества"
    }
  ];

  const achievements = [
    { number: "15+", label: "Лет на рынке телекоммуникаций" },
    { number: "2,500+", label: "Довольных клиентов" },
    { number: "5,000+", label: "Реализованных проектов" },
    { number: "99.9%", label: "Время безотказной работы" },
    { number: "200+", label: "Точек Free Wi-Fi в Минске" },
    { number: "24/7", label: "Техническая поддержка" }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Hero Section */}
      <section className="gradient-bg py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6 animate-fade-in">
              О компании
            </h1>
            <p className="text-xl mb-8 text-gray-100 max-w-3xl mx-auto animate-slide-up delay-100">
              Деловая сеть — ваш надежный партнер в мире телекоммуникаций
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            <div className="animate-slide-up">
              <h2 className="text-3xl font-bold text-secondary mb-6">
                Кто мы
              </h2>
              <div className="space-y-4 text-gray-700 text-lg leading-relaxed">
                <p>
                  <strong className="text-secondary">"Деловая сеть"</strong> — интернет-оператор для бизнеса. 
                  Фокусируемся на инфраструктурных решениях в области связи под ключ.
                </p>
                <p>
                  Предоставляем доступ в Интернет, проектируем и строим корпоративные сети связи. 
                  Организовываем IP-телефонию и общественный Wi-Fi.
                </p>
                <p>
                  Стремимся улучшить городскую среду c помощью <strong>Free Wi-Fi Minsk</strong> — 
                  нашего проекта по обеспечению бесплатного доступа в интернет в общественных местах.
                </p>
              </div>
            </div>
            <div className="animate-slide-up delay-200">
              <img 
                src="https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                alt="Команда Деловая сеть" 
                className="rounded-xl shadow-2xl w-full h-auto"
              />
            </div>
          </div>

          {/* Mission & Vision */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <Card className="animate-slide-up delay-300">
              <CardContent className="p-8">
                <div className="flex items-center mb-4">
                  <Target className="w-8 h-8 text-primary mr-3" />
                  <h3 className="text-2xl font-bold text-secondary">Наша миссия</h3>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  Обеспечивать стабильной и качественной связью предприятия Беларуси, 
                  способствуя развитию цифровой экономики и повышению конкурентоспособности бизнеса.
                </p>
              </CardContent>
            </Card>

            <Card className="animate-slide-up delay-400">
              <CardContent className="p-8">
                <div className="flex items-center mb-4">
                  <Award className="w-8 h-8 text-accent mr-3" />
                  <h3 className="text-2xl font-bold text-secondary">Наше видение</h3>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  Стать ведущим поставщиком телекоммуникационных услуг в Беларуси, 
                  создавая современную IT-инфраструктуру для успешного развития бизнеса.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-secondary mb-6">
              Наши направления
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Полный спектр телекоммуникационных услуг для вашего успеха
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <Card key={index} className={`card-hover animate-slide-up delay-${(index + 1) * 100}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-secondary mb-2">
                          {service.title}
                        </h3>
                        <p className="text-gray-600">
                          {service.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="py-20 gradient-accent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-6">
              Наши достижения
            </h2>
            <p className="text-xl text-gray-100">
              Цифры, которые говорят о нашей надежности
            </p>
          </div>

          <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-8">
            {achievements.map((achievement, index) => (
              <div key={index} className={`text-center text-white animate-slide-up delay-${(index + 1) * 100}`}>
                <div className="text-3xl lg:text-4xl font-bold mb-2">
                  {achievement.number}
                </div>
                <div className="text-gray-100">
                  {achievement.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-secondary mb-6">
              Наши ценности
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center animate-slide-up">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-secondary mb-4">Надежность</h3>
                <p className="text-gray-600">
                  Гарантируем стабильную работу наших сервисов и оперативное решение любых вопросов.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center animate-slide-up delay-200">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center mx-auto mb-6">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-secondary mb-4">Клиентоориентированность</h3>
                <p className="text-gray-600">
                  Каждое решение создаем с учетом индивидуальных потребностей и особенностей бизнеса клиента.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center animate-slide-up delay-300">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
                  <Network className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-secondary mb-4">Инновации</h3>
                <p className="text-gray-600">
                  Внедряем передовые технологии и следим за трендами в сфере телекоммуникаций.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16 bg-secondary">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            Готовы начать сотрудничество?
          </h2>
          <p className="text-xl text-gray-200 mb-8">
            Свяжитесь с нами для получения персонального предложения
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <div className="flex items-center text-white">
              <span className="w-4 h-4 mr-2">📞</span>
              <span>+375 17 123-45-67</span>
            </div>
            <div className="flex items-center text-white">
              <span className="w-4 h-4 mr-2">✉️</span>
              <span>info@delovaya-set.by</span>
            </div>
            <div className="flex items-center text-white">
              <span className="w-4 h-4 mr-2">📍</span>
              <span>г. Минск, ул. Деловая, 1</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}