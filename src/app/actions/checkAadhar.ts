"use server";
import { getCycleEnd } from "@/lib/cycle";
import { hasRole } from "@/lib/auth";
import { connectDB } from "@/lib/mongoose";
import Beneficiary from "@/models/Beneficiary";

export async function checkAadharDuplicate(aadhar: string) {
  if (!(await hasRole("USER"))) return { exists: false };
  await connectDB();
  
  try {
    const existing = await Beneficiary.findOne({ aadharNumber: aadhar }).lean();
    
    if (existing) {
      // 1. Expiry date
      const expiryDate = existing.verificationCycle?.endDate;
      const validUntil = new Date(expiryDate || getCycleEnd(new Date())).toLocaleDateString("en-IN");

      // 2. Calculate Ration Count from your distributionHistory array
      const rationCount = Array.isArray(existing.distributionHistory) 
        ? existing.distributionHistory.length 
        : 0;

        

      // 3. Return the exact fields matching your schema
      return { 
        exists: true, 
        message: `Already registered. Verified until ${validUntil}`,
        name: existing.fullName,
        mobileNumber: existing.mobileNumber.toString() || "N/A",
        status: existing.status,
        rationCount: rationCount
      };
    }
    
    return { exists: false };
  } catch (error) {
    console.error("Aadhaar Check Error:", error);
    return { exists: false };
  }
}