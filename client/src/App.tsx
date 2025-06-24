import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import ServicesPage from "@/pages/services";
import SolutionsPage from "@/pages/solutions";
import SupportPage from "@/pages/support";
import AboutPage from "@/pages/about";
import NotFound from "@/pages/not-found";
import PaymentSuccess from "@/pages/payment-success";

function Router() {
  const { isAuthenticated, isLoading } = useCustomAuth();

  return (
    <Switch>
      <Route path="/services" component={ServicesPage} />
      <Route path="/solutions" component={SolutionsPage} />
      <Route path="/support" component={SupportPage} />
      <Route path="/about" component={AboutPage} />
      <Route path="/payment-success" component={PaymentSuccess} />
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
