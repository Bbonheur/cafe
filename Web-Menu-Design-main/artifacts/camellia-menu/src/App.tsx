import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import MenuPage from "@/pages/public/menu";
import AdminLogin from "@/pages/admin/login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminCategories from "@/pages/admin/categories";
import AdminMenuItems from "@/pages/admin/menu-items";
import AdminLayout from "@/components/layout/admin-layout";
import { useGetAuthMe, getGetAuthMeQueryKey } from "@workspace/api-client-react";

// Configure token getter
setAuthTokenGetter(() => localStorage.getItem("camellia_token"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      // Auto-refresh: keep public menu (and admin views) in sync with the DB
      // without requiring a manual page refresh.
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      refetchInterval: 10_000,
      refetchIntervalInBackground: false,
      staleTime: 5_000,
    },
  },
});

function AdminRoute({ component: Component, ...rest }: any) {
  const [location, setLocation] = useLocation();
  const token = localStorage.getItem("camellia_token");
  const { isError } = useGetAuthMe({
    query: {
      queryKey: getGetAuthMeQueryKey(),
      retry: false,
      enabled: !!token
    }
  });

  useEffect(() => {
    if (!token || isError) {
      if (isError) localStorage.removeItem("camellia_token");
      setLocation("/admin/login");
    }
  }, [token, isError, setLocation]);

  if (!token || isError) return null;

  return (
    <AdminLayout>
      <Component {...rest} />
    </AdminLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={MenuPage} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={() => <AdminRoute component={AdminDashboard} />} />
      <Route path="/admin/categories" component={() => <AdminRoute component={AdminCategories} />} />
      <Route path="/admin/menu-items" component={() => <AdminRoute component={AdminMenuItems} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
