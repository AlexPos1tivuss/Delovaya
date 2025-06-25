import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { CreditCard, X, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface BillingModalProps {
  onClose: () => void;
  onBalanceUpdate?: (newBalance: number) => void;
}

export default function BillingModal({ onClose, onBalanceUpdate }: BillingModalProps) {
  const [amount, setAmount] = useState("");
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
  const { toast } = useToast();

  const paymentMutation = useMutation({
    mutationFn: async (paymentData: any) => {
      const response = await apiRequest("POST", "/api/payments/process", paymentData);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        onBalanceUpdate?.(data.newBalance);
        toast({
          title: "Платеж успешно выполнен",
          description: `Баланс пополнен на ${amount} BYN`,
        });
        onClose();
      }
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка платежа",
        description: error.message || "Произошла ошибка при обработке платежа",
        variant: "destructive",
      });
    },
  });

  // Luhn algorithm for card validation
  const validateCardNumber = (number: string) => {
    const cleanNumber = number.replace(/\D/g, '');
    if (cleanNumber.length < 13 || cleanNumber.length > 19) return false;
    
    let sum = 0;
    let shouldDouble = false;
    
    for (let i = cleanNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cleanNumber.charAt(i), 10);
      
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    
    return (sum % 10) === 0;
  };

  const validateExpiry = (expiry: string) => {
    const match = expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!match) return false;
    
    const month = parseInt(match[1], 10);
    const year = parseInt(match[2], 10) + 2000;
    
    if (month < 1 || month > 12) return false;
    
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    
    return year > currentYear || (year === currentYear && month >= currentMonth);
  };

  const validateCVV = (cvv: string) => {
    return /^\d{3,4}$/.test(cvv);
  };

  const handleCardDataChange = (field: keyof typeof cardData, value: string) => {
    let formattedValue = value;
    
    if (field === 'number') {
      formattedValue = value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').trim();
    } else if (field === 'expiry') {
      formattedValue = value.replace(/\D/g, '').replace(/(\d{2})(\d{2})/, '$1/$2').substr(0, 5);
    } else if (field === 'cvv') {
      formattedValue = value.replace(/\D/g, '').substr(0, 4);
    }
    
    setCardData(prev => ({ ...prev, [field]: formattedValue }));
    
    // Clear errors on change
    setCardErrors(prev => ({ ...prev, [field]: "" }));
  };

  const validateForm = () => {
    const errors = { number: "", expiry: "", cvv: "", holder: "" };
    let isValid = true;

    if (!validateCardNumber(cardData.number)) {
      errors.number = "Неверный номер карты";
      isValid = false;
    }

    if (!validateExpiry(cardData.expiry)) {
      errors.expiry = "Неверная дата истечения";
      isValid = false;
    }

    if (!validateCVV(cardData.cvv)) {
      errors.cvv = "Неверный CVV код";
      isValid = false;
    }

    if (!cardData.holder.trim()) {
      errors.holder = "Введите имя держателя карты";
      isValid = false;
    }

    setCardErrors(errors);
    return isValid;
  };

  const handleSubmit = () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Ошибка",
        description: "Введите корректную сумму",
        variant: "destructive",
      });
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsProcessing(true);
    
    paymentMutation.mutate({
      amount: parseFloat(amount),
      cardData: cardData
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

          {/* Card Payment Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CreditCard className="w-5 h-5 mr-2" />
                Оплата банковской картой
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="cardNumber">Номер карты</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={cardData.number}
                    onChange={(e) => handleCardDataChange('number', e.target.value)}
                    maxLength={19}
                  />
                  {cardErrors.number && (
                    <p className="text-sm text-red-500 mt-1">{cardErrors.number}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiry">Срок действия</Label>
                    <Input
                      id="expiry"
                      placeholder="MM/YY"
                      value={cardData.expiry}
                      onChange={(e) => handleCardDataChange('expiry', e.target.value)}
                      maxLength={5}
                    />
                    {cardErrors.expiry && (
                      <p className="text-sm text-red-500 mt-1">{cardErrors.expiry}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      value={cardData.cvv}
                      onChange={(e) => handleCardDataChange('cvv', e.target.value)}
                      maxLength={4}
                      type="password"
                    />
                    {cardErrors.cvv && (
                      <p className="text-sm text-red-500 mt-1">{cardErrors.cvv}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="holder">Имя держателя карты</Label>
                  <Input
                    id="holder"
                    placeholder="IVAN PETROV"
                    value={cardData.holder}
                    onChange={(e) => handleCardDataChange('holder', e.target.value.toUpperCase())}
                  />
                  {cardErrors.holder && (
                    <p className="text-sm text-red-500 mt-1">{cardErrors.holder}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Button */}
          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={onClose}>
              Отмена
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={paymentMutation.isPending || isProcessing}
              className="min-w-[120px]"
            >
              {paymentMutation.isPending || isProcessing ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Обработка...
                </div>
              ) : (
                `Оплатить ${amount ? parseFloat(amount).toFixed(2) : '0.00'} BYN`
              )}
            </Button>
          </div>

          {/* Security Notice */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
              <span className="font-medium text-green-800">Безопасная оплата</span>
            </div>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• Все платежи защищены SSL-шифрованием</li>
              <li>• Данные карт не сохраняются на наших серверах</li>
              <li>• Средства зачисляются на баланс в течение 5 минут</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}