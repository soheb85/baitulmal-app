"use client";

import { useState } from "react";
import { requestPasswordReset, resetPassword } from "@/app/actions/authActions";
import { useRouter } from "next/navigation";
import { Smartphone, ShieldCheck, CheckCircle2, Lock, Phone } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { showMessage } from "@/components/ui/Feedback";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [mobileNumber, setMobileNumber] = useState("");
  const [formData, setFormData] = useState({ pin: "", newPassword: "" });
  const router = useRouter();

  // Ensure only numbers are typed
  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, ""); // Remove non-digits
    if (value.length <= 10) {
      setMobileNumber(value);
    }
  };

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Frontend Validation
    if (mobileNumber.length !== 10) {
      showMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    // Send mobile number to request the PIN
    const res = await requestPasswordReset(mobileNumber);
    if (res.success) {
      setStep(2);
    } else {
      showMessage(res.message);
    }
    setLoading(false);
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Frontend Validation
    if (formData.pin.length !== 6) {
      showMessage("Please enter the complete 6-digit PIN.");
      return;
    }
    if (formData.newPassword.length < 6) {
      showMessage("Your new password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    // Passing mobileNumber (mapped to username for backend compatibility) along with PIN and new password
    const res = await resetPassword({ username: mobileNumber, ...formData });
    
    if (res.success) {
      showMessage("Password changed successfully!", "success");
      router.push("/login");
    } else {
      showMessage(res.message);
    }
    setLoading(false);
  };

  return (
    <AuthLayout
      icon={step === 1 ? Smartphone : ShieldCheck}
      title={step === 1 ? "Forgot Password?" : "Verify Reset PIN"}
      subtitle={
        step === 1
          ? "Enter your registered mobile number to receive a 6-digit reset PIN."
          : "Check your messages/email for the PIN we just sent you."
      }
      onBack={() => router.push("/login")}
    >
      {step === 1 ? (
        <form onSubmit={handleRequest} className="space-y-5">
          <TextField
            required
            label="Mobile Number"
            icon={Phone}
            type="tel"
            autoComplete="username"
            placeholder="10-digit mobile number"
            value={mobileNumber}
            onChange={handleMobileChange}
          />
          <Button loading={loading} disabled={mobileNumber.length !== 10}>
            Send Reset PIN
          </Button>
        </form>
      ) : (
        <form onSubmit={handleReset} className="space-y-5 animate-in fade-in slide-in-from-right-4">
          <TextField
            required
            label="6-Digit PIN"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            className="text-center text-2xl font-bold tracking-[0.4em]"
            value={formData.pin}
            onChange={(e) => setFormData({ ...formData, pin: e.target.value.replace(/\D/g, "") })}
          />
          <TextField
            required
            label="New Password"
            icon={Lock}
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={formData.newPassword}
            onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
          />
          <Button
            icon={CheckCircle2}
            loading={loading}
            disabled={formData.pin.length !== 6 || formData.newPassword.length < 6}
          >
            Update Password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
