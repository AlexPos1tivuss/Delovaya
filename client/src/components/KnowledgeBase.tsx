import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, X } from "lucide-react";

interface KnowledgeBaseProps {
  onClose: () => void;
}

export default function KnowledgeBase({ onClose }: KnowledgeBaseProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  const faqCategories = [
    {
      title: "Подключение и настройка",
      items: [
        {
          id: "wifi-setup",
          title: "Настройка Wi-Fi роутера",
          description: "Пошаговая инструкция",
        },
        {
          id: "speed-test",
          title: "Проверка скорости интернета",
          description: "Как правильно тестировать",
        },
        {
          id: "connection-issues",
          title: "Проблемы с подключением",
          description: "Частые причины и решения",
        },
      ],
    },
    {
      title: "Сетевая безопасность",
      items: [
        {
          id: "firewall-setup",
          title: "Настройка сетевого экрана",
          description: "Защита корпоративной сети",
        },
        {
          id: "vpn-setup",
          title: "Настройка VPN",
          description: "Безопасное удаленное подключение",
        },
        {
          id: "diploma-check",
          title: "Проверка подлинности диплома",
          description: "Через государственные реестры",
        },
      ],
    },
  ];

  const answers: Record<string, string> = {
    "wifi-setup": "Для настройки Wi-Fi роутера: 1) Подключите устройство к сети 2) Откройте 192.168.1.1 в браузере 3) Введите логин/пароль admin/admin 4) Настройте SSID и пароль сети 5) Сохраните настройки",
    "speed-test": "Для корректной проверки скорости: отключите все программы, использующие интернет, подключитесь через кабель (не Wi-Fi), используйте speedtest.net или наш тест скорости в личном кабинете",
    "connection-issues": "Частые причины проблем: 1) Повреждение кабеля 2) Проблемы с роутером 3) Перегрузка сети 4) Неоплаченные услуги. Решение: проверьте соединения, перезагрузите оборудование, обратитесь в поддержку",
    "cert-types": "Типы сертификатов ЭП: 1) Для торгов - участие в госзакупках 2) Для отчетности - подача отчетов в госорганы 3) Для ГИС ЖКХ - работа с коммунальными услугами. Каждый тип имеет свои особенности применения",
    "cert-install": "Установка сертификата: 1) Скачайте файл из личного кабинета 2) Откройте 'Управление сертификатами' 3) Импортируйте сертификат 4) Установите пароль 5) Проверьте корректность установки",
    "diploma-check": "Проверка диплома: используйте официальные реестры Министерства образования, введите данные диплома в поисковую форму, получите справку о подлинности документа",
  };

  const handleQuestionClick = (questionId: string) => {
    setSelectedAnswer(questionId);
  };

  const filteredCategories = faqCategories.map(category => ({
    ...category,
    items: category.items.filter(item =>
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter(category => category.items.length > 0);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="bg-accent text-white p-6 -m-6 mb-6">
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-bold">База знаний</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="Поиск по базе знаний..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* FAQ Categories */}
          <div className="grid md:grid-cols-2 gap-6">
            {filteredCategories.map((category) => (
              <div key={category.title} className="space-y-4">
                <h3 className="text-lg font-semibold text-secondary">{category.title}</h3>
                <div className="space-y-2">
                  {category.items.map((item) => (
                    <Card
                      key={item.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => handleQuestionClick(item.id)}
                    >
                      <CardContent className="p-3">
                        <div className="font-medium text-sm">{item.title}</div>
                        <div className="text-xs text-gray-600">{item.description}</div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* FAQ Answer Display */}
          {selectedAnswer && (
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <h4 className="font-semibold text-blue-900 mb-2">Ответ:</h4>
                <p className="text-blue-800">{answers[selectedAnswer]}</p>
              </CardContent>
            </Card>
          )}

          {filteredCategories.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              По вашему запросу ничего не найдено
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
