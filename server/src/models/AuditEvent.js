import mongoose from "mongoose";

const AuditEventSchema = new mongoose.Schema(
  {
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      required: true,
    },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    action: {
      type: String,
      enum: [
        "INCIDENT_CREATED",
        "ALERT_DEDUPLICATED",
        "STATUS_CHANGED",
        "NOTE_ADDED",
        "HANDOFF_REQUESTED",
        "HANDOFF_ACCEPTED",
        "HANDOFF_REJECTED",
        "HANDOFF_CANCELLED",
        "INCIDENT_RESOLVED",
      ],
      required: true,
    },
    description: { type: String, trim: true },
    metadata: { type: Object, default: {} },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.AuditEvent || mongoose.model("AuditEvent", AuditEventSchema);
