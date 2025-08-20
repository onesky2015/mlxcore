import { BrowserRouter as Router, Routes, Route } from "react-router";
import { AuthProvider } from "@getmocha/users-service/react";
import HomePage from "@/react-app/pages/Home";
import DashboardPage from "@/react-app/pages/Dashboard";
import VideoStudioPage from "@/react-app/pages/VideoStudio";
import PricingPage from "@/react-app/pages/Pricing";
import AuthCallbackPage from "@/react-app/pages/AuthCallback";
import AboutPage from "@/react-app/pages/About";
import HelpPage from "@/react-app/pages/Help";
import AdminPage from "@/react-app/pages/Admin";
import SubscriptionPage from "@/react-app/pages/Subscription";
import PaymentPage from "@/react-app/pages/Payment";
import LoginPage from "@/react-app/pages/Login";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/video-studio" element={<VideoStudioPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/subscription" element={<SubscriptionPage />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
