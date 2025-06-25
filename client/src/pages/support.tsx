import { useState } from "react";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, X } from "lucide-react";
import ChatBot from "@/components/ChatBot";

export default function SupportPage() {
  const [messages, setMessages] = useState([
    {
      type: "bot",
      content: "Здравствуйте! Я чат-бот компании \"Деловая сеть\". Выберите интересующий вас вопрос или задайте свой:",
    },
  ]);

  const quickQuestions = [
    { id: "tariffs", label: "Тарифы и услуги", emoji: "📋" },
    { id: "connection", label: "Подключение интернета", emoji: "🔌" },
    { id: "payment", label: "Способы оплаты", emoji: "💳" },
    { id: "technical", label: "Техническая поддержка", emoji: "🛠️" },
    { id: "signature", label: "Электронная подпись", emoji: "🔐" },
  ];

  const responses: Record<string, string> = {
    tariffs: "У нас есть различные тарифы для бизнеса: от 100 Мбит/с (45 BYN/месяц) до 1000 Мбит/с (150 BYN/месяц). Также доступны корпоративные решения для крупных компаний.",
    connection: "Подключение интернета происходит в несколько этапов: подача заявки → техническое обследование → прокладка кабеля → настройка оборудования. Сроки: 7-30 дней для обычного подключения, до 4 месяцев для ВОЛС.",
    payment: "Принимаем оплату: банковский перевод, онлайн-банкинг, банковские карты, наличные в офисе. Доступна автоплата для удобства клиентов.",
    technical: "Техподдержка работает 24/7. Телефон: +375 17 123-45-67. Также доступны онлайн-чат, личный кабинет и заявки через сайт. Среднее время реагирования: 15 минут.",
    signature: "Электронная подпись выпускается за 1-3 рабочих дня. Стоимость символическая. Поддерживаем сертификаты для торгов, отчетности и ГИС ЖКХ.",
  };

  const handleQuestionClick = (questionId: string) => {
    const question = quickQuestions.find(q => q.id === questionId);
    if (!question) return;

    // Add user question
    setMessages(prev => [...prev, {
      type: "user",
      content: question.label,
    }]);

    // Add bot response after a short delay
    setTimeout(() => {
      setMessages(prev => [...prev, {
        type: "bot",
        content: responses[questionId],
      }]);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Hero Section */}
      <section className="gradient-bg py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6 animate-fade-in">
              Поддержка
            </h1>
            <p className="text-xl mb-8 text-gray-100 max-w-3xl mx-auto animate-slide-up delay-100">
              Мы всегда готовы помочь. Задайте вопрос нашему боту или выберите из популярных тем
            </p>
          </div>
        </div>
      </section>

      {/* Quick Questions */}
      <section className="py-8 bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-semibold text-center text-secondary mb-6">
            Часто задаваемые вопросы
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            {quickQuestions.map((question) => (
              <Button
                key={question.id}
                variant="outline"
                onClick={() => handleQuestionClick(question.id)}
                className="border-primary text-primary hover:bg-primary hover:text-white transition-colors"
              >
                <span className="mr-2">{question.emoji}</span>
                {question.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Chat Interface */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="shadow-lg">
            <CardHeader className="bg-primary text-white">
              <div className="flex items-center">
                <MessageCircle className="w-6 h-6 mr-3" />
                <CardTitle className="text-xl">Чат с поддержкой</CardTitle>
              </div>
            </CardHeader>
            
            <CardContent className="p-0">
              {/* Messages Area */}
              <div className="h-96 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-gray-50">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`${
                      message.type === "user" ? "text-right" : "text-left"
                    }`}
                  >
                    <div
                      className={`inline-block p-4 rounded-lg max-w-[80%] animate-slide-up ${
                        message.type === "user"
                          ? "bg-primary text-white"
                          : "bg-white text-gray-800 border border-gray-200"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="p-6 border-t border-gray-200 bg-white">
                <h4 className="font-semibold text-secondary mb-4">
                  Выберите вопрос или свяжитесь напрямую:
                </h4>
                <div className="grid md:grid-cols-2 gap-3">
                  {quickQuestions.map((question) => (
                    <Button
                      key={question.id}
                      variant="outline"
                      size="sm"
                      className="text-left justify-start text-sm"
                      onClick={() => handleQuestionClick(question.id)}
                    >
                      <span className="mr-2">{question.emoji}</span>
                      {question.label}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-left justify-start text-sm"
                  >
                    <span className="mr-2">📞</span>
                    Позвонить: +375 17 203-01-01
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Contact Info */}
      <section className="py-16 bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              Другие способы связи
            </h2>
            <p className="text-xl text-gray-200">
              Мы работаем для вас круглосуточно
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 text-white">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📞</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Телефон</h3>
              <p className="text-gray-200">+375 17 123-45-67</p>
              <p className="text-sm text-gray-300">24/7 техподдержка</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">✉️</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Email</h3>
              <p className="text-gray-200">support@delovaya-set.by</p>
              <p className="text-sm text-gray-300">Ответ в течение часа</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📍</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Офис</h3>
              <p className="text-gray-200">г. Минск, ул. Деловая, 1</p>
              <p className="text-sm text-gray-300">Пн-Пт: 9:00-18:00</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Chat Bot */}
      <ChatBot />
    </div>
  );
}