import mongoose from "mongoose";

const HandoffSchema = new mongoose.Schema(
  {
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      required: true,
    },
    fromEngineer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    toEngineer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reason: { type: String, trim: true },
    investigationContext: { type: String, trim: true },
    nextAction: { type: String, trim: true },
    status: {
      type: String,
      enum: ["Pending", "Accepted", "Rejected", "Cancelled"],
      default: "Pending",
    },
    rejectionReason: { type: String, default: null },
    requestedAt: { type: Date, default: Date.now },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Enforce no self-handoff
HandoffSchema.pre("save", function (next) {
  if (this.fromEngineer.equals(this.toEngineer)) {
    this.status = "Rejected";
    this.rejectionReason = "Self-handoff not allowed";
  }
  next();
});

export default mongoose.models.Handoff || mongoose.model("Handoff", HandoffSchema);