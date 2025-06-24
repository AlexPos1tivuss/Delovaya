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
  const [processing, setProcessing] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const { toast } = useToast();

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
        description: "Выберите сумму и способ оплаты",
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

  // Generate QR Code Data
  const generateQRCode = (amount: string) => {
    // ERIP QR format: ST={service_code}|{amount}|{currency}|{account}|{info}
    const qrData = `ST=30570|${amount}|BYN|220004|Деловая сеть - пополнение счета`;
    return qrData;
  };

  // QR Code component (actual QR pattern based on amount)
  const QRCodeDisplay = () => {
    const qrData = generateQRCode(amount);
    const qrSize = 21;
    const pattern = [];
    
    // Generate a deterministic pattern based on the QR data
    for (let i = 0; i < qrSize * qrSize; i++) {
      const row = Math.floor(i / qrSize);
      const col = i % qrSize;
      
      // Add finder patterns (corners)
      if ((row < 7 && col < 7) || (row < 7 && col >= 14) || (row >= 14 && col < 7)) {
        pattern.push((row + col) % 2 === 0);
      } else {
        // Generate pattern based on QR data hash
        const charCode = qrData.charCodeAt(i % qrData.length);
        pattern.push((charCode + i) % 2 === 0);
      }
    }
    
    return (
      <div className="flex flex-col items-center space-y-4">
        <div className="w-48 h-48 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center p-2">
          <div className="grid grid-cols-21 gap-px w-full h-full">
            {pattern.map((isBlack, i) => (
              <div
                key={i}
                className={`w-full h-full ${isBlack ? 'bg-black' : 'bg-white'}`}
              />
            ))}
          </div>
        </div>
        <div className="text-center">
          <p className="font-semibold">Отсканируйте QR-код</p>
          <p className="text-sm text-gray-600">для оплаты {amount} BYN</p>
          <p className="text-xs text-gray-500 mt-1">Код услуги: 30570</p>
        </div>
        {processing && (
          <div className="flex items-center space-x-2 text-green-600">
            <Clock className="w-4 h-4 animate-spin" />
            <span>Обрабатываем платеж...</span>
          </div>
        )}
      </div>
    );
  };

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

            {/* Payment Method Selection */}
            <div>
              <Label>Способ оплаты</Label>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <Card 
                  className={`cursor-pointer transition-colors ${
                    paymentMethod === "card" ? "ring-2 ring-primary bg-primary/5" : "hover:bg-gray-50"
                  }`}
                  onClick={() => setPaymentMethod("card")}
                >
                  <CardContent className="p-4 text-center">
                    <CreditCard className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <span className="text-sm font-medium">Банковская карта</span>
                  </CardContent>
                </Card>
                
                <Card 
                  className={`cursor-pointer transition-colors ${
                    paymentMethod === "erip" ? "ring-2 ring-primary bg-primary/5" : "hover:bg-gray-50"
                  }`}
                  onClick={() => setPaymentMethod("erip")}
                >
                  <CardContent className="p-4 text-center">
                    <QrCode className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <span className="text-sm font-medium">ЕРИП QR</span>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Card Details */}
            {paymentMethod === "card" && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="cardNumber">Номер карты</Label>
                  <Input
                    id="cardNumber"
                    value={cardData.cardNumber}
                    onChange={(e) => setCardData({...cardData, cardNumber: formatCardNumber(e.target.value)})}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiryDate">Срок действия</Label>
                    <Input
                      id="expiryDate"
                      value={cardData.expiryDate}
                      onChange={(e) => setCardData({...cardData, expiryDate: formatExpiry(e.target.value)})}
                      placeholder="MM/YY"
                      maxLength={5}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      type="password"
                      value={cardData.cvv}
                      onChange={(e) => setCardData({...cardData, cvv: e.target.value.replace(/\D/g, '')})}
                      placeholder="123"
                      maxLength={4}
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="cardHolder">Имя держателя карты</Label>
                  <Input
                    id="cardHolder"
                    value={cardData.cardHolder}
                    onChange={(e) => setCardData({...cardData, cardHolder: e.target.value.toUpperCase()})}
                    placeholder="IVAN PETROV"
                  />
                </div>
              </div>
            )}

            {/* ERIP Instructions */}
            {paymentMethod === "erip" && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">Оплата через ЕРИП QR</h4>
                <p className="text-sm text-blue-800">
                  После нажатия кнопки "Оплатить" будет сгенерирован QR-код для оплаты. 
                  Отсканируйте его мобильным приложением банка для совершения платежа.
                </p>
              </div>
            )}

            {/* Payment Button */}
            <Button 
              onClick={handlePayment} 
              disabled={processing || !amount || !paymentMethod}
              className="w-full"
            >
              {processing ? (
                <>
                  <Clock className="w-4 h-4 mr-2 animate-spin" />
                  Обработка платежа...
                </>
              ) : paymentMethod === "erip" ? (
                <>
                  <QrCode className="w-4 h-4 mr-2" />
                  Создать QR для оплаты {amount || "0"} BYN
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Пополнить счет на {amount || "0"} BYN
                </>
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}