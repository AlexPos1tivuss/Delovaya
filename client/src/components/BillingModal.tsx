import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { CreditCard, Building2, X, Wallet, QrCode, CheckCircle, Smartphone } from "lucide-react";
import QRCode from 'qrcode';

interface BillingModalProps {
  onClose: () => void;
  onBalanceUpdate?: (newBalance: number) => void;
}

export default function BillingModal({ onClose, onBalanceUpdate }: BillingModalProps) {
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardData, setCardData] = useState({
    number: "",
    expiry: "",
    cvv: "",
    holder: ""
  });
  const [cardErrors, setCardErrors] = useState({
    number: "",
    expiry: "",
    cvv: "",
    holder: ""
  });
  const [showQR, setShowQR] = useState(false);
  const [qrScanned, setQrScanned] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState("");
  const [paymentUrl, setPaymentUrl] = useState("");
  const [paymentId, setPaymentId] = useState("");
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
    // Open ERIP payment in new tab
    const eripUrl = `https://erip.by/payment?service=delovaya-set&amount=${amount}`;
    window.open(eripUrl, '_blank');
    
    toast({
      title: "Переход к оплате",
      description: "Откроется новая вкладка для оплаты через ЕРИП",
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="bg-primary text-white p-6 -m-6 mb-6">
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-bold">Пополнение баланса</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Amount Input */}
          <Card>
            <CardHeader>
              <CardTitle>Сумма пополнения</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="amount">Сумма (BYN)</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="100.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    min="1"
                    step="0.01"
                  />
                </div>
                <div className="flex space-x-2">
                  {[50, 100, 200, 500].map((preset) => (
                    <Button
                      key={preset}
                      variant="outline"
                      size="sm"
                      onClick={() => setAmount(preset.toString())}
                    >
                      {preset} BYN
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