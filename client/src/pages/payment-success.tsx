import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle } from 'lucide-react';

export default function PaymentSuccess() {
  useEffect(() => {
    // Get payment ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const paymentId = urlParams.get('id');
    const amount = urlParams.get('amount');
    
    if (paymentId) {
      // Mark payment as completed
      const completedPayments = JSON.parse(localStorage.getItem('completedPayments') || '[]');
      if (!completedPayments.includes(paymentId)) {
        completedPayments.push(paymentId);
        localStorage.setItem('completedPayments', JSON.stringify(completedPayments));
      }
    }
  }, []);

  const urlParams = new URLSearchParams(window.location.search);
  const amount = urlParams.get('amount');

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl text-green-600">Оплата успешна!</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">
            Ваш платеж на сумму <span className="font-bold">{amount} BYN</span> успешно обработан.
          </p>
          <p className="text-sm text-gray-500">
            Средства будут зачислены на ваш счет в течение нескольких минут.
          </p>
          <div className="pt-4">
            <p className="text-xs text-gray-400">
              Деловая сеть • +375 17 203-01-01
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}