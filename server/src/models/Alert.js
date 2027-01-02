import mongoose from "mongoose";

const AlertSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    severity: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      required: true,
    },
    source: { type: String, trim: true },
    fingerprint: { type: String, required: true },
    processedStatus: {
      type: String,
      enum: ["Created", "Deduplicated"],
      default: "Created",
    },
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
    },
    receivedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.Alert || mongoose.model("Alert", AlertSchema);