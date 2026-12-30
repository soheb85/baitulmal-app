"use client";

import { useState } from "react";
import { loginUser } from "@/app/actions/authActions";
import { Lock, LogIn, ShieldCheck, Phone } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import NavigationLoader from "@/components/ui/NavigationLoader";
import { showMessage } from "@/components/ui/Feedback";

export default function LoginPage() {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  
  const { isNavigating, handleBack } = useBackNavigation("/");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // --- 10-Digit Validation Check ---
    if (formData.username.length !== 10) {
      showMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    const res = await loginUser(formData);
    if (res.success) {
      handleBack("/");
    } else {
      showMessage(res.message);
      setLoading(false);
    }
  };

  if (isNavigating) return <NavigationLoader message="Signing In..." />;

  return (
    <AuthLayout
      icon={ShieldCheck}
      title="Member & Trustee Login"
      subtitle="Baitulmal Management System"
      onBack={() => handleBack("/")}
    >
      <form onSubmit={handleLogin} className="space-y-4">
        <TextField
          required
          label="Mobile Number"
          icon={Phone}
          type="tel"
          maxLength={10}
          autoComplete="username"
          placeholder="10-digit mobile number"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value.replace(/\D/g, "") })}
        />
        <TextField
          required
          label="Password"
          icon={Lock}
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        />
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => handleBack("/login/forget-password")}
            className="min-h-11 px-2 -mt-2 text-sm font-medium text-green-700 dark:text-green-400"
          >
            Forgot Password?
          </button>
        </div>
        <Button icon={LogIn} loading={loading}>
          {loading ? "Verifying..." : "Sign In"}
        </Button>
      </form>

      <p className="mt-8 text-center text-base text-gray-500 dark:text-gray-400">
        New volunteer?
        <button
          onClick={() => handleBack("/register-user")}
          className="min-h-11 px-2 font-semibold text-green-700 dark:text-green-400"
        >
          Register here
        </button>
      </p>
    </AuthLayout>
  );
}
