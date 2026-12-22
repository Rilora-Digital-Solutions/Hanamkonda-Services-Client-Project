import mongoose from "mongoose";

const bookingStatus = ["New", "Contacted", "Confirmed", "In Progress", "Completed", "Cancelled"];

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true, index: true },
    idempotencyKey: { type: String, trim: true, default: "", index: true },
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    service: { type: String, required: true, trim: true },
    serviceSnapshot: {
      serviceId: { type: mongoose.Schema.Types.ObjectId, ref: "Service", default: null },
      name: { type: String, trim: true, default: "" },
      description: { type: String, trim: true, default: "" },
      imageUrl: { type: String, trim: true, default: "" },
    },
    houseNumber: { type: String, required: true, trim: true },
    locality: { type: String, required: true, trim: true },
    landmark: { type: String, trim: true, default: "" },
    pincode: { type: String, required: true, trim: true },
    postOffice: { type: String, trim: true, default: "" },
    district: { type: String, trim: true, default: "" },
    state: { type: String, trim: true, default: "" },
    city: { type: String, required: true, enum: ["Hanamkonda", "Kazipet", "Warangal"] },
    date: { type: String, required: true },
    requirements: { type: String, trim: true, default: "" },
    status: { type: String, enum: bookingStatus, default: "New" },
    adminNotes: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);

bookingSchema.index({ name: "text", mobile: "text", bookingId: "text", service: "text" });
bookingSchema.index({ status: 1, createdAt: -1 });

export { bookingStatus };
export default mongoose.model("Booking", bookingSchema);
