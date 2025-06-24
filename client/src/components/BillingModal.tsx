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

  const openERIP = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Ошибка",
        description: "Введите корректную сумму",
        variant: "destructive",
      });
      return;
    }

    // Generate unique payment ID and URL with session info
    const newPaymentId = `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const sessionToken = Math.random().toString(36).substr(2, 15);
    const newPaymentUrl = `${window.location.origin}/payment-success?id=${newPaymentId}&amount=${amount}&session=${sessionToken}`;
    
    // Store session info in multiple storage methods for cross-device detection
    const paymentData = {
      sessionToken,
      amount,
      timestamp: Date.now(),
      status: 'pending'
    };
    
    localStorage.setItem(`payment_session_${newPaymentId}`, JSON.stringify(paymentData));
    
    // Also store in a way that persists across browser sessions/devices
    try {
      // Use IndexedDB or similar persistent storage
      sessionStorage.setItem(`payment_session_${newPaymentId}`, JSON.stringify(paymentData));
      
      // Try to use a more global approach
      const globalKey = `erip_payment_${newPaymentId}_${sessionToken}`;
      localStorage.setItem(globalKey, JSON.stringify(paymentData));
      
      // Set a flag that this payment was initiated
      localStorage.setItem('last_payment_id', newPaymentId);
      localStorage.setItem('last_payment_session', sessionToken);
    } catch (e) {
      console.log('Extended storage failed, using basic localStorage');
    }
    
    setPaymentId(newPaymentId);
    setPaymentUrl(newPaymentUrl);

    try {
      // Generate QR code
      const qrDataUrl = await QRCode.toDataURL(newPaymentUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      
      setQrCodeDataUrl(qrDataUrl);
      setShowQR(true);
      
      // Start polling for payment completion
      pollForPayment(newPaymentId);
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось создать QR код",
        variant: "destructive",
      });
    }
  };

  const pollForPayment = (paymentId: string) => {
    let pollCount = 0;
    const maxPolls = 150; // 5 minutes max polling
    
    const checkPayment = () => {
      // Check multiple storage methods for cross-device support
      const completedPayments = JSON.parse(localStorage.getItem('completedPayments') || '[]');
      const sessionInfo = JSON.parse(localStorage.getItem(`payment_session_${paymentId}`) || '{}');
      
      // Check if payment was completed (local)
      if (completedPayments.includes(paymentId)) {
        setQrScanned(true);
        setTimeout(() => {
          onBalanceUpdate?.(parseFloat(amount));
          toast({
            title: "Платеж завершен",
            description: `Баланс пополнен на ${amount} BYN`,
          });
          onClose();
        }, 2000);
        return;
      }
      
      // Check cross-device completion with multiple methods
      if (sessionInfo.sessionToken) {
        const keys = [
          `payment_completed_${paymentId}`,
          `payment_global_${paymentId}_${sessionInfo.sessionToken}`,
          `erip_payment_${paymentId}_${sessionInfo.sessionToken}`,
          `erip_completed_${paymentId}`,
          `completed_${paymentId}_${sessionInfo.sessionToken}`
        ];
        
        for (const key of keys) {
          const completion = localStorage.getItem(key) || sessionStorage.getItem(key);
          if (completion) {
            try {
              const completionData = JSON.parse(completion);
              if (completionData.completed || completionData.status === 'completed') {
                setQrScanned(true);
                setTimeout(() => {
                  onBalanceUpdate?.(parseFloat(amount));
                  toast({
                    title: "Платеж завершен",
                    description: `Баланс пополнен на ${amount} BYN`,
                  });
                  onClose();
                }, 2000);
                return;
              }
            } catch (e) {
              console.log('Error parsing completion data:', e);
            }
          }
        }
      }
      
      // Also check for any completed payments with matching amount
      const lastPaymentId = localStorage.getItem('last_payment_id');
      const lastPaymentSession = localStorage.getItem('last_payment_session');
      if (lastPaymentId && lastPaymentSession) {
        const anyCompletedKey = `completed_${lastPaymentId}_${lastPaymentSession}`;
        const anyCompleted = localStorage.getItem(anyCompletedKey) || sessionStorage.getItem(anyCompletedKey);
        if (anyCompleted) {
          try {
            const data = JSON.parse(anyCompleted);
            if (data.completed && data.amount === amount) {
              setQrScanned(true);
              setTimeout(() => {
                onBalanceUpdate?.(parseFloat(amount));
                toast({
                  title: "Платеж завершен",
                  description: `Баланс пополнен на ${amount} BYN`,
                });
                onClose();
              }, 2000);
              return;
            }
          } catch (e) {
            console.log('Error checking last payment:', e);
          }
        }
      }
      
      pollCount++;
      if (pollCount < maxPolls) {
        // Continue polling every 2 seconds
        setTimeout(checkPayment, 2000);
      } else {
        // Stop polling after 5 minutes
        toast({
          title: "Время ожидания истекло",
          description: "Проверьте статус платежа в истории операций",
          variant: "destructive",
        });
      }
    };
    
    // Also listen for custom payment events (for better mobile support)
    const handlePaymentEvent = (event: CustomEvent) => {
      if (event.detail.paymentId === paymentId) {
        setQrScanned(true);
        setTimeout(() => {
          onBalanceUpdate?.(parseFloat(amount));
          toast({
            title: "Платеж завершен",
            description: `Баланс пополнен на ${amount} BYN`,
          });
          onClose();
        }, 2000);
      }
    };
    
    window.addEventListener('paymentCompleted', handlePaymentEvent as EventListener);
    checkPayment();
    
    // Cleanup event listener
    return () => {
      window.removeEventListener('paymentCompleted', handlePaymentEvent as EventListener);
    };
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
                Показать QR код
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

        {/* QR Code Modal */}
        {showQR && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <div className="text-center mb-4">
                <h3 className="font-bold text-lg">Оплата через ЕРИП</h3>
              </div>
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-64 h-64 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center mx-auto mb-4 overflow-hidden">
                    {qrScanned ? (
                      <CheckCircle className="w-24 h-24 text-green-500" />
                    ) : qrCodeDataUrl ? (
                      <img 
                        src={qrCodeDataUrl} 
                        alt="QR Code for payment" 
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <QrCode className="w-24 h-24 text-gray-400" />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    {qrScanned ? "Платеж обработан!" : "Отсканируйте QR-код в приложении банка"}
                  </p>
                  <p className="text-xs text-gray-500 mb-3">
                    Сумма к оплате: {amount} BYN
                  </p>
                  {!qrScanned && paymentUrl && (
                    <div className="space-y-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.open(paymentUrl, '_blank')}
                        className="text-xs w-full"
                      >
                        Открыть ссылку для оплаты
                      </Button>
                      <p className="text-xs text-gray-400">
                        Или скопируйте ссылку: <br/>
                        <span className="break-all font-mono text-blue-600">{paymentUrl}</span>
                      </p>
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <Button onClick={() => setShowQR(false)} variant="outline">
                    {qrScanned ? "Закрыть" : "Отмена"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}