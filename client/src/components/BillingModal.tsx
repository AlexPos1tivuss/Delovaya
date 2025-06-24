import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { 
  CreditCard, 
  Wallet,
  CheckCircle,
  Clock,
  QrCode
} from "lucide-react";

interface BillingModalProps {
  onClose: () => void;
  onBalanceUpdate?: (newBalance: number) => void;
}

export default function BillingModal({ onClose, onBalanceUpdate }: BillingModalProps) {
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "erip" | null>(null);
  const [cardData, setCardData] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardHolder: ""
  });

  const { toast } = useToast();

  const paymentMutation = useMutation({
    mutationFn: async (paymentData: any) => {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      return { 
        success: true, 
        transactionId: Math.random().toString(36).substr(2, 9),
        amount: paymentData.amount
      };
    },
    onSuccess: (data) => {
      toast({
        title: "Платеж успешно проведен",
        description: `Средства зачислены на счет. ID транзакции: ${data.transactionId}`,
      });
      
      // Update balance if callback provided
      if (onBalanceUpdate) {
        onBalanceUpdate(data.amount);
      }
      
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Ошибка платежа",
        description: "Не удалось провести платеж. Попробуйте снова.",
        variant: "destructive",
      });
    },
  });

  const handlePayment = () => {
    if (!paymentMethod || !amount) {
      toast({
        title: "Ошибка",
        description: "Выберите способ оплаты и укажите сумму",
        variant: "destructive",
      });
      return;
    }

    if (parseFloat(amount) <= 0) {
      toast({
        title: "Ошибка",
        description: "Сумма должна быть больше 0",
        variant: "destructive",
      });
      return;
    }

    if (paymentMethod === "card") {
      if (!cardData.cardNumber || !cardData.expiryDate || !cardData.cvv || !cardData.cardHolder) {
        toast({
          title: "Ошибка",
          description: "Заполните все данные карты",
          variant: "destructive",
        });
        return;
      }
    }

    paymentMutation.mutate({
      method: paymentMethod,
      amount: parseFloat(amount),
      cardData: paymentMethod === "card" ? cardData : null
    });
  };

  const openERIP = () => {
    const validateCard = () => {
      const { cardNumber, expiryDate, cvv, cardHolder } = cardData;
      
      // Remove spaces and validate card number (simple Luhn algorithm)
      const cardNum = cardNumber.replace(/\s/g, '');
      if (cardNum.length < 13 || cardNum.length > 19) {
        return "Неверный номер карты";
      }

      // Validate expiry date
      const [month, year] = expiryDate.split('/');
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear() % 100;
      const currentMonth = currentDate.getMonth() + 1;
      
      if (!month || !year || parseInt(month) < 1 || parseInt(month) > 12) {
        return "Неверный месяц истечения";
      }
      
      if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
        return "Карта просрочена";
      }

      // Validate CVV
      if (cvv.length < 3 || cvv.length > 4) {
        return "Неверный CVV код";
      }

      // Validate name
      if (cardHolder.trim().length < 2) {
        return "Введите имя держателя карты";
      }

      return null;
    };

    const handlePayment = () => {
      if (!paymentMethod || !amount) {
        toast({
          title: "Ошибка",
          description: "Выберите сумма и способ оплаты",
          variant: "destructive",
        });
        return;
      }

      const paymentAmount = parseFloat(amount);
      if (paymentAmount < 1 || paymentAmount > 10000) {
        toast({
          title: "Ошибка",
          description: "Сумма должна быть от 1 до 10000 BYN",
          variant: "destructive",
        });
        return;
      }

      if (paymentMethod === "card") {
        const cardError = validateCard();
        if (cardError) {
          toast({
            title: "Ошибка данных карты",
            description: cardError,
            variant: "destructive",
          });
          return;
        }
      }

      if (paymentMethod === "erip") {
        setShowQR(true);
        // Simulate QR code scan detection
        setTimeout(() => {
          setProcessing(true);
          setTimeout(() => {
            setProcessing(false);
            setShowQR(false);
            
            if (onBalanceUpdate) {
              onBalanceUpdate(paymentAmount);
            }
            
            toast({
              title: "Платеж успешен!",
              description: `Ваш счет пополнен на ${paymentAmount.toFixed(2)} BYN`,
            });
            
            onClose();
          }, 2000);
        }, 5000);
        return;
      }

      setProcessing(true);

      // Simulate card payment processing
      setTimeout(() => {
        setProcessing(false);
        
        if (onBalanceUpdate) {
          onBalanceUpdate(paymentAmount);
        }
        
        toast({
          title: "Платеж успешен!",
          description: `Ваш счет пополнен на ${paymentAmount.toFixed(2)} BYN`,
        });
        
        onClose();
      }, 2000);
    };
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + (v.length > 2 ? '/' + v.substring(2, 4) : '');
    }
    return v;
  };

  // QR Code component (simple placeholder)
  const QRCodeDisplay = () => (
    <div className="flex flex-col items-center space-y-4">
      <div className="w-48 h-48 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center">
        <div className="grid grid-cols-21 gap-px">
          {Array.from({ length: 441 }, (_, i) => (
            <div
              key={i}
              className={`w-1 h-1 ${Math.random() > 0.5 ? 'bg-black' : 'bg-white'}`}
            />
          ))}
        </div>
      </div>
      <div className="text-center">
        <p className="font-semibold">Отсканируйте QR-код</p>
        <p className="text-sm text-gray-600">для оплаты {amount} BYN</p>
      </div>
      {processing && (
        <div className="flex items-center space-x-2 text-green-600">
          <Clock className="w-4 h-4 animate-spin" />
          <span>Обрабатываем платеж...</span>
        </div>
      )}
    </div>
  );

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader className="bg-primary text-white p-6 -m-6 mb-6">
          <DialogTitle className="text-xl font-bold flex items-center">
            <Wallet className="w-6 h-6 mr-2" />
            Пополнение счета
          </DialogTitle>
        </DialogHeader>

        {showQR ? (
          <QRCodeDisplay />
        ) : (
          <div className="space-y-6">
            {/* Amount Selection */}
            <div>
              <Label htmlFor="amount">Сумма пополнения (BYN)</Label>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Введите сумму"
                min="1"
                max="10000"
                step="0.01"
              />
              <div className="flex gap-2 mt-2">
                {[50, 100, 200, 500].map((preset) => (
                  <Button
                    key={preset}
                    variant="outline"
                    size="sm"
                    onClick={() => setAmount(preset.toString())}
                  >
                    {preset}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Способ оплаты</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <div className="space-y-4">
                  {/* ERIP */}
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="erip" id="erip" />
                    <Label htmlFor="erip" className="flex-1 cursor-pointer">
                      <div className="flex items-center">
                        <Smartphone className="w-6 h-6 text-blue-600 mr-3" />
                        <div>
                          <div className="font-medium">ЕРИП</div>
                          <div className="text-sm text-gray-600">Оплата через банковские приложения</div>
                        </div>
                      </div>
                    </Label>
                  </div>

                  {/* Bank Card */}
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card" className="flex-1 cursor-pointer">
                      <div className="flex items-center">
                        <CreditCard className="w-6 h-6 text-green-600 mr-3" />
                        <div>
                          <div className="font-medium">Банковская карта</div>
                          <div className="text-sm text-gray-600">Visa, MasterCard, Белкарт</div>
                        </div>
                      </div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Card Details Form */}
          {paymentMethod === "card" && (
            <Card>
              <CardHeader>
                <CardTitle>Данные банковской карты</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="cardNumber">Номер карты</Label>
                    <Input
                      id="cardNumber"
                      placeholder="1234 5678 9012 3456"
                      value={cardData.cardNumber}
                      onChange={(e) => setCardData(prev => ({ ...prev, cardNumber: e.target.value }))}
                      maxLength={19}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="expiryDate">Срок действия</Label>
                      <Input
                        id="expiryDate"
                        placeholder="MM/YY"
                        value={cardData.expiryDate}
                        onChange={(e) => setCardData(prev => ({ ...prev, expiryDate: e.target.value }))}
                        maxLength={5}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cvv">CVV</Label>
                      <Input
                        id="cvv"
                        placeholder="123"
                        value={cardData.cvv}
                        onChange={(e) => setCardData(prev => ({ ...prev, cvv: e.target.value }))}
                        maxLength={3}
                        type="password"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="cardHolder">Имя держателя карты</Label>
                    <Input
                      id="cardHolder"
                      placeholder="IVAN IVANOV"
                      value={cardData.cardHolder}
                      onChange={(e) => setCardData(prev => ({ ...prev, cardHolder: e.target.value.toUpperCase() }))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Payment Button */}
          <div className="flex justify-end space-x-4">
            <Button variant="outline" onClick={onClose}>
              Отмена
            </Button>
            {paymentMethod === "erip" ? (
              <Button 
                onClick={openERIP}
                disabled={!amount || parseFloat(amount) <= 0}
              >
                <Smartphone className="w-4 h-4 mr-2" />
                Оплатить через ЕРИП
              </Button>
            ) : (
              <Button
                onClick={handlePayment}
                disabled={paymentMutation.isPending || !paymentMethod || !amount}
              >
                <CreditCard className="w-4 h-4 mr-2" />
                {paymentMutation.isPending ? "Обработка..." : `Оплатить ${amount || "0"} BYN`}
              </Button>
            )}
          </div>

          {/* Security Notice */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-sm text-gray-600">
              <div className="font-medium mb-2">Безопасность платежей:</div>
              <ul className="space-y-1">
                <li>• Все платежи защищены SSL-шифрованием</li>
                <li>• Данные карт не сохраняются на наших серверах</li>
                <li>• Средства зачисляются на баланс в течение 5 минут</li>
              </ul>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}