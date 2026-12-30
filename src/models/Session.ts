import mongoose, { Schema } from "mongoose";

// One document per login. The browser only holds the random token; we store its hash,
// so a copy of the database cannot be used to log in as someone.
const SessionSchema = new Schema({
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  // TTL index: MongoDB removes the session once this time has passed
  expiresAt: { type: Date, required: true, expires: 0 },
});

export default mongoose.models.Session || mongoose.model("Session", SessionSchema);
