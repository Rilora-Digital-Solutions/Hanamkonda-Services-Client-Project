import "dotenv/config";
import { connectDatabase } from "../config/database.js";
import Admin from "../models/Admin.js";
import Service from "../models/Service.js";

const services = [
  { name: "Plumbing", description: "Reliable plumbing and repair services.", icon: "🔧", category: "Home Services", displayOrder: 1, active: true },
  { name: "Electrical", description: "Electrical installation and maintenance.", icon: "⚡", category: "Home Services", displayOrder: 2, active: true },
  { name: "Cleaning", description: "Home and office cleaning services.", icon: "🧹", category: "Home Services", displayOrder: 3, active: true },
  { name: "Painting", description: "Professional painting for homes.", icon: "🎨", category: "Home Services", displayOrder: 4, active: true },
  { name: "Carpentry", description: "Furniture repair and woodwork.", icon: "🪚", category: "Home Services", displayOrder: 5, active: true },
  { name: "Gardening", description: "Garden maintenance and landscaping.", icon: "🌱", category: "Home Services", displayOrder: 6, active: true },
  { name: "Home Shifting", description: "Affordable packing and shifting.", icon: "🚚", category: "Moving Services", displayOrder: 7, active: true },
  { name: "AC Services", description: "AC installation and maintenance.", icon: "❄️", category: "Home Services", displayOrder: 8, active: true },
];

async function seed() {
  await connectDatabase(process.env.MONGODB_URI);

  const username = (process.env.ADMIN_USERNAME || "admin2026").trim().toLowerCase();
  let admin = await Admin.findOne({ username }).select("+passwordHash");
  if (!admin) {
    admin = new Admin({ username, name: "Administrator", role: "admin" });
    await admin.setPassword(process.env.ADMIN_PASSWORD || "Admin@2026");
    await admin.save();
    console.log("Created initial administrator account.");
  } else {
    console.log("Administrator account already exists.");
  }

  for (const service of services) {
    await Service.updateOne(
      { name: service.name },
      {
        $set: { icon: service.icon },
        $setOnInsert: {
          name: service.name,
          description: service.description,
          category: service.category,
          displayOrder: service.displayOrder,
          active: service.active,
          imageUrl: "",
        },
      },
      { upsert: true },
    );
  }
  console.log("Service catalog synchronized.");
  process.exit(0);
}

seed().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
