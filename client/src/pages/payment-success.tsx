import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowLeft } from 'lucide-react';

export default function PaymentSuccess() {
  const [isProcessed, setIsProcessed] = useState(false);
  
  useEffect(() => {
    const processPayment = async () => {
      // Get payment ID from URL
      const urlParams = new URLSearchParams(window.location.search);
      const paymentId = urlParams.get('id');
      const amount = urlParams.get('amount');
      
      if (paymentId && !isProcessed) {
        const sessionToken = urlParams.get('session');
        
        // Mark payment as completed in database
        setIsProcessed(true);
        
        try {
          // Update payment status in database
          await fetch(`/api/payments/${paymentId}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status: 'completed' })
          });
          
          // Trigger custom event for any listening components
          window.dispatchEvent(new CustomEvent('paymentCompleted', { 
            detail: { paymentId, amount, sessionToken } 
          }));
          
          // Send to parent window if opened as popup
          if (window.opener) {
            window.opener.postMessage({
              type: 'PAYMENT_COMPLETED',
              data: { paymentId, amount, sessionToken, completed: true }
            }, '*');
          }
          
          // For mobile devices, try to close the window/tab after delay
          if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
            setTimeout(() => {
              try {
                window.close();
              } catch (e) {
                console.log('Payment completed successfully');
              }
            }, 3000);
          }
        } catch (error) {
          console.error('Error updating payment status:', error);
        }
      }
    };
    
    processPayment();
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