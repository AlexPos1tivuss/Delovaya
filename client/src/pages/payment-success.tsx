import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowLeft } from 'lucide-react';

export default function PaymentSuccess() {
  const [isProcessed, setIsProcessed] = useState(false);
  
  useEffect(() => {
    // Get payment ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const paymentId = urlParams.get('id');
    const amount = urlParams.get('amount');
    
    if (paymentId && !isProcessed) {
      // Mark payment as completed
      const completedPayments = JSON.parse(localStorage.getItem('completedPayments') || '[]');
      if (!completedPayments.includes(paymentId)) {
        completedPayments.push(paymentId);
        localStorage.setItem('completedPayments', JSON.stringify(completedPayments));
        setIsProcessed(true);
        
        // Also trigger a custom event for better mobile detection
        window.dispatchEvent(new CustomEvent('paymentCompleted', { 
          detail: { paymentId, amount } 
        }));

        // Send confirmation to server
        fetch('/api/confirm-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            paymentId,
            amount,
            userId: localStorage.getItem('currentUserId') // We'll set this from the billing modal
          })
        }).catch(err => console.error('Payment confirmation failed:', err));
        
        // For mobile devices, try to close the window/tab
        if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
          setTimeout(() => {
            try {
              window.close();
            } catch (e) {
              // If can't close, show success message
              console.log('Payment completed successfully');
            }
          }, 3000);
        }
      }
    }
  }, [isProcessed]);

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
          <div className="pt-4 space-y-3">
            <Button 
              onClick={() => window.close()} 
              variant="outline" 
              className="w-full"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Закрыть окно
            </Button>
            <p className="text-xs text-gray-400">
              Деловая сеть • +375 17 203-01-01
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}