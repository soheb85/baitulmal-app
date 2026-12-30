/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { hasRole, NOT_ALLOWED } from "@/lib/auth";
import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";
import { getSession } from "./authActions";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

// --- LIVE AVAILABILITY CHECK ---
export async function checkAvailability(type: "username" | "email", value: string) {
  // The types are not enforced at runtime, and this action is public
  if ((type !== "username" && type !== "email") || typeof value !== "string") return { available: false };

  await connectDB();
  const exists = await User.findOne({ [type]: value }).select("_id").lean();
  return { available: !exists };
}

export async function getPendingUsersCount() {
  if (!(await hasRole("SUPER_ADMIN"))) return { success: false, count: 0 };
  await connectDB();
  try {
    const count = await User.countDocuments({ isApproved: false }); 
    return { success: true, count };
  } catch (error) {
    console.error("Failed to get pending users count:", error);
    return { success: false, count: 0 };
  }
}

// Sign-up of a volunteer. A super admin must approve the account
export async function registerUser(formData: any) {
  await connectDB();
  
  try {
    const { name, username, email, password } = formData;
    if (![name, username, email, password].every((v) => typeof v === "string" && v.trim())) {
      return { success: false, message: "Please fill in all fields." };
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) return { success: false, message: "This username/mobile is already registered." };

    const existingEmail = await User.findOne({ email });
    if (existingEmail) return { success: false, message: "This email is already registered." };

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      username: username, 
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "USER", 
      isApproved: false,
      // Default to false for security; admin must explicitly grant these
      hasCollectionAccess: false,
      canSubmitCollection: false,
      canApproveCollection: false,
    });

    return { success: true, message: "Registration successful! Please ask the Super Admin to approve your account." };
  } catch (error: any) {
    return { success: false, message: "Error: " + error.message };
  }
}

// Role, approval and permissions
export async function updateUserAdmin(userId: string, updateData: any) {
  const session = await getSession();
  if (session?.role !== "SUPER_ADMIN") return { success: false, message: "Unauthorized" };

  await connectDB();
  try {
    await User.findByIdAndUpdate(userId, {
      role: updateData.role,
      isApproved: updateData.isApproved,
      hasCollectionAccess: updateData.hasCollectionAccess,
      canSubmitCollection: updateData.canSubmitCollection,
      canApproveCollection: updateData.canApproveCollection,
    });
    
    revalidatePath("/admin/users");
    return { success: true, message: "User permissions updated successfully!" };
  } catch (error: any) {
    return { success: false, message: "Update failed: " + error.message };
  }
}

export async function getAllUsers() {
  if (!(await hasRole("SUPER_ADMIN"))) return [];
  await connectDB();
  const users = await User.find({ role: { $ne: "SUPER_ADMIN" } }) 
    .select("name username email isApproved role hasCollectionAccess canSubmitCollection canApproveCollection _id") 
    .sort({ createdAt: -1 })
    .lean();

  return JSON.parse(JSON.stringify(users));
}

export async function deleteUser(userId: string) {
  if (!(await hasRole("SUPER_ADMIN"))) return { success: false, message: NOT_ALLOWED };
  try {
    await connectDB();
    await User.findByIdAndDelete(userId);
    revalidatePath("/admin/users");
    return { success: true, message: "User removed successfully" };
  } catch {
    return { success: false, message: "Failed to remove user" };
  }
}