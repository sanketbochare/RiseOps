import mongoose from "mongoose";

const CounterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    seq: { type: Number, required: true },
  },
  { timestamps: false },
);

export default mongoose.models.Counter ||
  mongoose.model("Counter", CounterSchema);
