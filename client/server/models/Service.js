import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    description: { type: String, trim: true, default: "" },
    imageUrl: { type: String, trim: true, default: "" },
    icon: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "General" },
    active: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

serviceSchema.index({ active: 1, displayOrder: 1, name: 1 });

export default mongoose.model("Service", serviceSchema);
