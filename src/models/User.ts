import { Schema, model, models } from "mongoose";

const UserSchema = new Schema({
  name: { 
    type: String, 
    required: true, 
    trim: true 
  },
  username: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  role: { 
    type: String, 
    enum: ["SUPER_ADMIN", "USER", "ADMIN"], 
    default: "USER" 
  },
  isApproved: { 
    type: Boolean, 
    default: false 
  },

  // --- Collection permissions ---
  hasCollectionAccess: { 
    type: Boolean, 
    default: false // Controls if the user can SEE the "Baitulmal Collections" card on the Dashboard
  },
  canSubmitCollection: { 
    type: Boolean, 
    default: false // Controls if the user can create and submit a Daily Challan
  },
  canApproveCollection: { 
    type: Boolean, 
    default: false // Controls if the user can review and Accept/Reject Challans
  },
  // ---------------------------------------------

  // Reset fields with index for faster lookup
  resetToken: { 
    type: String, 
    default: null,
    index: true 
  },
  resetTokenExpiry: { 
    type: Date, 
    default: null 
  },
  // Login attempts in the current 15-minute window
  loginAttempts: { 
    type: Number, 
    default: 0 
  },
  loginWindowEnd: { 
    type: Date, 
    default: null 
  },
  // Wrong PINs entered in the current reset window
  resetAttempts: { 
    type: Number, 
    default: 0 
  },
}, { 
  timestamps: true 
});

// Clear reset token if expired (optional logic)
UserSchema.methods.isResetTokenValid = function(token: string) {
    return this.resetToken === token && this.resetTokenExpiry > new Date();
};

export default models.User || model("User", UserSchema);