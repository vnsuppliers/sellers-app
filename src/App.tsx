import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { PublicRoute } from "@/components/layout/PublicRoute";

import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import UnApprovedProducts from "./pages/UnApprovedProducts";
import Orders from "./pages/Orders";
import Analytics from "./pages/Analytics";
// import Promotions from "./pages/Promotions";
import Profile from "./pages/Profile";
// import EditorDemo from "./pages/EditorDemo";
import NotFound from "./pages/NotFound";
import Help from "./pages/Help";
import Support from "./pages/Support";
import HelpRequestPage from "./pages/HelpRequest";
import SupportRequestPage from "./pages/SupportRequest";
import AddProductGuide from "@/pages/Guide/AddProductGuide";
import ReturnProducts from "./pages/ReturnProducts";
import ProductPolicy from "./pages/ProductPolicy";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            
            {/* Public routes */}
            <Route path="/login" element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } />
            <Route path="/register" element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } />
            
            {/* Protected routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/products" element={
              <ProtectedRoute>
                <Products />
              </ProtectedRoute>
            } />
            <Route path="/un-approved-products" element={
              <ProtectedRoute>
                <UnApprovedProducts />
              </ProtectedRoute>
            } />
            <Route path="/return-products" element={
              <ProtectedRoute>
                <ReturnProducts />
              </ProtectedRoute>
            } />
            <Route path="/orders" element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            } />
            <Route path="/analytics" element={
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            } />
            {/* <Route path="/promotions" element={
              <ProtectedRoute>
                <Promotions />
              </ProtectedRoute>
            } /> */}
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            {/* <Route path="/editor" element={
              <ProtectedRoute>
                <EditorDemo />
              </ProtectedRoute>
            } /> */}
            <Route path="/help" element={
              <ProtectedRoute>
                <Help />
              </ProtectedRoute>
            } />
            <Route path="/help-requests" element={
              <ProtectedRoute>
                <HelpRequestPage />
              </ProtectedRoute>
            } />
            <Route path="/support" element={
              <ProtectedRoute>
                <Support />
              </ProtectedRoute>
            } />
            <Route path="/support-requests" element={
              <ProtectedRoute>
                <SupportRequestPage />
              </ProtectedRoute>
            } />
            <Route path="/add-product-guide" element={
              <ProtectedRoute>
                <AddProductGuide />
              </ProtectedRoute>
            } />
            <Route path="/products-policy" element={
              <ProtectedRoute>
                <ProductPolicy />
              </ProtectedRoute>
            } />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
