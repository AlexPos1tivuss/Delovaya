import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, X } from "lucide-react";

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      type: "bot",
      content: "Здравствуйте! Я чат-бот компании \"Деловая сеть\". Выберите интересующий вас вопрос:",
    },
  ]);

  const questions = [
    { id: "tariffs", label: "📋 Тарифы и услуги", emoji: "📋" },
    { id: "connection", label: "🔌 Подключение интернета", emoji: "🔌" },
    { id: "payment", label: "💳 Способы оплаты", emoji: "💳" },
    { id: "support", label: "🛠️ Техническая поддержка", emoji: "🛠️" },
    { id: "equipment", label: "📡 Оборудование", emoji: "📡" },
    { id: "maintenance", label: "🔧 Обслуживание", emoji: "🔧" },
    { id: "business", label: "🏢 Корпоративные решения", emoji: "🏢" },
    { id: "security", label: "🔒 Сетевая безопасность", emoji: "🔒" },
    { id: "monitoring", label: "📊 Мониторинг сети", emoji: "📊" },
  ];

  const responses: Record<string, string> = {
    tariffs: "У нас есть различные тарифы для бизнеса: от 100 Мбит/с (45 BYN/месяц) до 1000 Мбит/с (150 BYN/месяц). Также доступны корпоративные решения со скидками до 30%.",
    connection: "Подключение интернета происходит в несколько этапов: подача заявки → техническое обследование → прокладка кабеля → настройка оборудования. Сроки: 7-30 дней для обычного подключения, до 4 месяцев для ВОЛС.",
    payment: "Принимаем оплату: банковский перевод, онлайн-банкинг, банковские карты, наличные в офисе. Доступна автоплата и рассрочка для крупных клиентов.",
    support: "Техподдержка работает 24/7. Телефон: +375 17 203-01-01. Также доступны онлайн-чат, личный кабинет и заявки через сайт. Среднее время ответа: 15 минут.",
    equipment: "Предоставляем современное сетевое оборудование: роутеры, коммутаторы, точки доступа Wi-Fi. Возможна аренда или покупка. Гарантия на оборудование 3 года.",
    maintenance: "Выполняем плановое и экстренное обслуживание сетей: диагностика, профилактика, модернизация. Договоры технического обслуживания со скидкой до 25%.",
    business: "Корпоративные решения включают: выделенные каналы связи, VPN-сети, облачные сервисы, IP-телефонию. Индивидуальные тарифы для крупного бизнеса.",
    security: "Услуги кибербезопасности: межсетевые экраны, антивирусная защита, мониторинг угроз, резервное копирование. Сертификаты безопасности различных типов.",
    monitoring: "Круглосуточный мониторинг сетевой инфраструктуры, анализ трафика, отчеты о производительности. Система уведомлений о сбоях в режиме реального времени.",
  };

  const handleQuestionClick = (questionId: string) => {
    const question = questions.find(q => q.id === questionId);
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

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <Button
        onClick={toggleChat}
        className="w-14 h-14 rounded-full shadow-lg hover:scale-105 transition-transform"
      >
        <MessageCircle className="w-6 h-6" />
      </Button>

      {isOpen && (
        <Card className="absolute bottom-16 right-0 w-80 shadow-2xl animate-scale-in">
          <CardHeader className="bg-primary text-white p-4">
            <div className="flex justify-between items-center">
              <CardTitle className="font-semibold">Поддержка</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleChat}
                className="text-white hover:bg-white/20 p-1 h-auto"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="h-64 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`${
                    message.type === "user" ? "text-right" : "text-left"
                  }`}
                >
                  <div
                    className={`inline-block p-3 rounded-lg text-sm max-w-[80%] ${
                      message.type === "user"
                        ? "bg-primary text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-gray-200">
              <div className="space-y-2">
                {questions.map((question) => (
                  <Button
                    key={question.id}
                    variant="outline"
                    size="sm"
                    className="w-full text-left justify-start text-xs"
                    onClick={() => handleQuestionClick(question.id)}
                  >
                    {question.label}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
