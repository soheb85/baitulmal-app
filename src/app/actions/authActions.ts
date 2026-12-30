/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import Session from "@/models/Session";
import { createSession, destroySession, readSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import nodemailer from "nodemailer";

const MAX_LOGIN_ATTEMPTS = 10;

// LOGIN
export async function loginUser(formData: any) {
  const { username, password } = formData;
  if (typeof username !== "string" || typeof password !== "string") {
    return { success: false, message: "Invalid login details" };
  }

  await connectDB();

  const user = await User.findOne({ username });
  if (!user) return { success: false, message: "User not found" };
  if (!user.isApproved) return { success: false, message: "Admin approval pending" };

  // Start a new 15-minute window if the last one is over
  const now = new Date();
  await User.updateOne(
    { _id: user._id, loginWindowEnd: { $not: { $gt: now } } },
    { $set: { loginAttempts: 0, loginWindowEnd: new Date(now.getTime() + 15 * 60000) } }
  );

  // Count the attempt before comparing, so parallel guesses cannot get past the limit
  const allowed = await User.findOneAndUpdate(
    { _id: user._id, loginAttempts: { $not: { $gte: MAX_LOGIN_ATTEMPTS } } },
    { $inc: { loginAttempts: 1 } }
  );
  if (!allowed) return { success: false, message: "Too many attempts. Please try again in 15 minutes." };

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return { success: false, message: "Invalid password" };

  await User.updateOne({ _id: user._id }, { $set: { loginAttempts: 0 } });

  if (user.role !== "SUPER_ADMIN" && (await getSettings()).maintenanceMode) {
    return { success: false, message: "The app is closed for maintenance. Please try again later." };
  }

  await createSession(String(user._id));

  return { success: true };
}

// LOGOUT
export async function logoutUser() {
  await destroySession();
}

// CHECK SESSION
export async function getSession() {
  return readSession();
}

// 1. Email Transporter Configuration
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const MAX_PIN_ATTEMPTS = 5;

// 2. Request Password Reset (Updated with Email)
export async function requestPasswordReset(username: string) {
  if (typeof username !== "string") return { success: false, message: "Invalid request." };

  await connectDB();
  const user = await User.findOne({ username });
  
  if (!user || !user.email) {
    return { success: false, message: "User or registered email not found." };
  }

  // Asking for a new PIN must not hand out fresh guesses, so the count carries over
  // until the previous PIN has expired.
  const windowOpen = user.resetTokenExpiry && user.resetTokenExpiry > new Date();
  if (windowOpen && user.resetAttempts >= MAX_PIN_ATTEMPTS) {
    return { success: false, message: "Too many wrong PINs. Please try again in 15 minutes." };
  }
  if (!windowOpen) user.resetAttempts = 0;

  // Generate 6-digit PIN
  const pin = randomInt(100000, 1000000).toString();
  
  user.resetToken = pin;
  user.resetTokenExpiry = new Date(Date.now() + 15 * 60000); // 15 Minute expiry
  await user.save();

  try {
    await transporter.sendMail({
      from: `"Baitulmal System" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Password Reset PIN - Baitulmal",
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #2563eb;">Password Reset Request</h2>
          <p>Hello <b>${user.name}</b>,</p>
          <p>You requested a password reset. Use the following 6-digit PIN to proceed:</p>
          <div style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1e293b; padding: 10px 0;">
            ${pin}
          </div>
          <p style="color: #ef4444; font-size: 12px;">This PIN will expire in 15 minutes.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="font-size: 11px; color: #94a3b8;">If you didn't request this, please ignore this email.</p>
        </div>
      `,
    });

    return { success: true, message: "Reset PIN sent to your registered email." };
  } catch (error) {
    console.error("Email Error:", error);
    return { success: false, message: "Failed to send email. Contact Admin." };
  }
}

// 3. Complete Password Reset
export async function resetPassword(formData: any) {
  const { username, pin, newPassword } = formData;
  if (![username, pin, newPassword].every((v) => typeof v === "string")) {
    return { success: false, message: "Invalid request." };
  }
  if (newPassword.length < 6) {
    return { success: false, message: "Password must be at least 6 characters." };
  }

  await connectDB();

  // Count the attempt before comparing, in one database step, so parallel guesses
  // cannot get past the limit.
  const user = await User.findOneAndUpdate(
    {
      username,
      resetToken: { $ne: null },
      resetTokenExpiry: { $gt: new Date() },
      resetAttempts: { $not: { $gte: MAX_PIN_ATTEMPTS } },
    },
    { $inc: { resetAttempts: 1 } },
    { returnDocument: "after" }
  );

  if (!user || user.resetToken !== pin) return { success: false, message: "Invalid or expired PIN" };

  // Hash new password
  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);
  
  // Clear token
  user.resetToken = null;
  user.resetTokenExpiry = null;
  user.resetAttempts = 0;
  user.loginAttempts = 0;
  
  await user.save();
  await Session.deleteMany({ userId: user._id }); // Log out every device
  return { success: true, message: "Password updated successfully!" };
}