import mongoose from "mongoose";

const InvestigationNoteSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    category: {
      type: String,
      enum: ["Symptom", "Cause", "Action", "Next Step", "General"],
      default: "General",
    },
    note: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const IncidentSchema = new mongoose.Schema(
  {
    incidentNumber: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    fingerprint: { type: String, required: true },
    severity: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      required: true,
    },
    status: {
      type: String,
      enum: ["Open", "Acknowledged", "Investigating", "Handoff Pending", "Resolved"],
      default: "Open",
    },
    isActive: { type: Boolean, default: true },
    acknowledgedAt: { type: Date, default: null },
    assignedEngineer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    originatingAlert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Alert",
    },
    occurrenceCount: { type: Number, default: 1 },
    investigationNotes: [InvestigationNoteSchema],
    rootCause: { type: String, default: null },
    actionsTaken: { type: String, default: null },
    resolutionSummary: { type: String, default: null },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// CRITICAL INDEX RULE: partialFilterExpression does NOT support $ne.
// Use { isActive: true } instead — resolved incidents are excluded.
IncidentSchema.index(
  { service: 1, fingerprint: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);

export default mongoose.models.Incident ||
  mongoose.model("Incident", IncidentSchema);
