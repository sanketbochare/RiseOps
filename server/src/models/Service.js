import mongoose from "mongoose";

const ServiceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true },
    primaryEngineer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    backupEngineer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      validate: {
        validator: function (value) {
          return !value || !value.equals(this.primaryEngineer);
        },
        message: "backupEngineer must be different from primaryEngineer",
      },
    },
    status: {
      type: String,
      enum: ["Healthy", "Degraded", "Down"],
      default: "Healthy",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Service || mongoose.model("Service", ServiceSchema);