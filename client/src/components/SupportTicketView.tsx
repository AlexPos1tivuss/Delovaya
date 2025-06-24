import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  X, 
  MessageSquare,
  Clock,
  CheckCircle,
  User,
  UserCog
} from "lucide-react";

interface SupportTicketViewProps {
  onClose: () => void;
}

export default function SupportTicketView({ onClose }: SupportTicketViewProps) {
  const [selectedTicket, setSelectedTicket] = useState<any>(null);

  const { data: tickets } = useQuery({
    queryKey: ["/api/support-tickets"],
  });

  const { data: messages } = useQuery({
    queryKey: ["/api/support-tickets", selectedTicket?.id, "messages"],
    enabled: !!selectedTicket,
  });

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
        <DialogHeader className="bg-primary text-white p-6 -m-6 mb-6">
          <div className="flex justify-between items-center">
            <DialogTitle className="text-xl font-bold flex items-center">
              <MessageSquare className="w-6 h-6 mr-2" />
              {selectedTicket ? `Обращение #${selectedTicket.id}` : "Мои обращения"}
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        {!selectedTicket ? (
          <div className="space-y-4 overflow-y-auto">
            {tickets && tickets.length > 0 ? (
              tickets.map((ticket: any) => (
                <Card 
                  key={ticket.id} 
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedTicket(ticket)}
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-semibold">{ticket.subject}</h3>
                          <Badge variant={ticket.status === "open" ? "destructive" : "secondary"}>
                            {ticket.status === "open" ? "Открыт" : "Закрыт"}
                          </Badge>
                          {ticket.priority === "high" && (
                            <Badge variant="destructive">Высокий приоритет</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2">{ticket.description}</p>
                        <p className="text-sm text-gray-500">
                          Создан: {new Date(ticket.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        {ticket.status === "open" ? (
                          <Clock className="w-4 h-4 text-yellow-500" />
                        ) : (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-8">
                <MessageSquare className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Нет обращений</h3>
                <p className="text-gray-600">У вас пока нет обращений в службу поддержки</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6 overflow-y-auto">
            <div className="flex items-center justify-between">
              <Button 
                variant="outline" 
                onClick={() => setSelectedTicket(null)}
              >
                ← Назад к списку
              </Button>
              <Badge variant={selectedTicket.status === "open" ? "destructive" : "secondary"}>
                {selectedTicket.status === "open" ? "Открыт" : "Закрыт"}
              </Badge>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>{selectedTicket.subject}</CardTitle>
                <p className="text-sm text-gray-600">
                  Создан: {new Date(selectedTicket.createdAt).toLocaleDateString()}
                </p>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{selectedTicket.description}</p>
              </CardContent>
            </Card>

            {messages && messages.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>История сообщений</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {messages.map((message: any, index: number) => (
                      <div 
                        key={index}
                        className={`flex ${message.isAdmin ? 'justify-start' : 'justify-end'}`}
                      >
                        <div 
                          className={`max-w-[70%] p-4 rounded-lg ${
                            message.isAdmin 
                              ? 'bg-gray-100 text-gray-900' 
                              : 'bg-primary text-white'
                          }`}
                        >
                          <div className="flex items-center space-x-2 mb-2">
                            {message.isAdmin ? (
                              <UserCog className="w-4 h-4" />
                            ) : (
                              <User className="w-4 h-4" />
                            )}
                            <span className="text-sm font-semibold">
                              {message.isAdmin ? 'Поддержка' : 'Вы'}
                            </span>
                            <span className="text-xs opacity-70">
                              {new Date(message.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="whitespace-pre-wrap">{message.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}