"use client";

import { useState, useEffect, useRef } from "react";
import { registerUser, checkAvailability } from "@/app/actions/userActions";
import { UserPlus, Lock, User, Loader2, Phone, Mail, CheckCircle2, ShieldAlert } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { showMessage } from "@/components/ui/Feedback";
import { useBackNavigation } from "@/hooks/useBackNavigation"; 
import NavigationLoader from "@/components/ui/NavigationLoader"; 

type CheckStatus = "idle" | "checking" | "available" | "taken";

function StatusIcon({ status }: { status: CheckStatus }) {
  if (status === "checking") return <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />;
  if (status === "available") return <CheckCircle2 className="w-5 h-5 text-green-600" />;
  if (status === "taken") return <ShieldAlert className="w-5 h-5 text-red-500" />;
  return null;
}

export default function RegisterUserPage() {
  const [formData, setFormData] = useState({ name: "", username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ success: boolean; message: string } | null>(null);

  // Live checking states
  const [userStatus, setUserStatus] = useState<CheckStatus>("idle");
  const [emailStatus, setEmailStatus] = useState<CheckStatus>("idle");

  const { isNavigating, handleBack } = useBackNavigation("/");
  
  // Separate refs so they don't cancel each other out
  const usernameTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const emailTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // --- Live Validation for Username (Mobile Number) ---
  useEffect(() => {
    const mobile = formData.username;

    if (usernameTimeoutRef.current) clearTimeout(usernameTimeoutRef.current);

    // Everything wrapped inside setTimeout to prevent synchronous cascading renders
    usernameTimeoutRef.current = setTimeout(async () => {
      if (mobile.length !== 10) {
        setUserStatus(prev => prev !== "idle" ? "idle" : prev); // Only update if needed
        return;
      }

      setUserStatus("checking");
      const res = await checkAvailability("username", mobile);
      setUserStatus(res.available ? "available" : "taken");
    }, 500);

    return () => {
      if (usernameTimeoutRef.current) clearTimeout(usernameTimeoutRef.current);
    };
  }, [formData.username]);

  // --- Live Validation for Email ---
  useEffect(() => {
    const email = formData.email;

    if (emailTimeoutRef.current) clearTimeout(emailTimeoutRef.current);

    emailTimeoutRef.current = setTimeout(async () => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setEmailStatus(prev => prev !== "idle" ? "idle" : prev);
        return;
      }

      setEmailStatus("checking");
      const res = await checkAvailability("email", email);
      setEmailStatus(res.available ? "available" : "taken");
    }, 500);

    return () => {
      if (emailTimeoutRef.current) clearTimeout(emailTimeoutRef.current);
    };
  }, [formData.email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (userStatus === "taken") return showMessage("This mobile number is already registered.");
    if (emailStatus === "taken") return showMessage("This email is already registered.");
    if (formData.username.length !== 10) return showMessage("Mobile number must be exactly 10 digits.");

    setLoading(true);
    setStatusMsg(null);
    
    const res = await registerUser(formData);
    
    if (res.success) {
      setStatusMsg({ success: true, message: res.message });
      setFormData({ name: "", username: "", email: "", password: "" });
      setUserStatus("idle");
      setEmailStatus("idle");
    } else {
      setStatusMsg({ success: false, message: res.message });
      setLoading(false);
    }
  };

  if (isNavigating) return <NavigationLoader message="Redirecting..." />;

  const isFormValid = 
    formData.name.trim().length > 2 &&
    formData.password.length >= 6 &&
    userStatus === "available" &&
    emailStatus === "available";

  if (statusMsg?.success) {
    return (
      <AuthLayout
        icon={CheckCircle2}
        title="Account Created!"
        subtitle="Your account is pending Super Admin approval. You will not be able to log in until approved."
        onBack={() => handleBack("/login")}
      >
        <Button onClick={() => handleBack("/login")}>Return to Login</Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={UserPlus}
      title="Register Member"
      subtitle="Create an account to manage distributions"
      onBack={() => handleBack("/login")}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextField
          required
          label="Full Name"
          icon={User}
          autoComplete="name"
          placeholder="Your full name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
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
          valid={userStatus === "available"}
          error={userStatus === "taken" ? "Number already registered" : undefined}
          trailing={<StatusIcon status={userStatus} />}
        />
        <TextField
          required
          label="Email Address"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value.toLowerCase() })}
          valid={emailStatus === "available"}
          error={emailStatus === "taken" ? "Email already in use" : undefined}
          trailing={<StatusIcon status={emailStatus} />}
        />
        <TextField
          required
          label="Password"
          icon={Lock}
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        />

        {statusMsg && (
          <p
            role="alert"
            className="p-3 rounded-xl text-sm font-medium text-center bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300"
          >
            {statusMsg.message}
          </p>
        )}

        <Button loading={loading} disabled={!isFormValid}>
          Request Access
        </Button>
      </form>

      <p className="mt-6 text-center text-base text-gray-500 dark:text-gray-400">
        Already have an account?
        <button
          onClick={() => handleBack("/login")}
          className="min-h-11 px-2 font-semibold text-green-700 dark:text-green-400"
        >
          Login
        </button>
      </p>
    </AuthLayout>
  );
}
