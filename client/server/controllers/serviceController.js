import Service from "../models/Service.js";
import { cleanText } from "../utils/sanitize.js";

export async function publicServices(request, response, next) {
  try {
    const services = await Service.find({ active: true }).sort({ displayOrder: 1, name: 1 });
    response.json({ services });
  } catch (error) {
    next(error);
  }
}

export async function adminServices(request, response, next) {
  try {
    const services = await Service.find().sort({ displayOrder: 1, name: 1 });
    response.json({ services });
  } catch (error) {
    next(error);
  }
}

export async function createService(request, response, next) {
  try {
    const name = cleanText(request.body.name);
    if (!name) {
      response.status(400).json({ error: "Service name is required." });
      return;
    }

    const imageUrl = request.file
      ? `/uploads/${request.file.filename}`
      : cleanText(request.body.imageUrl);

    const service = await Service.create({
      name,
      description: cleanText(request.body.description),
      imageUrl,
      icon: cleanText(request.body.icon),
      category: cleanText(request.body.category) || "General",
      active: request.body.active !== "false" && request.body.active !== false,
      displayOrder: Number.isFinite(Number(request.body.displayOrder)) ? Number(request.body.displayOrder) : 0,
    });

    response.status(201).json({ service });
  } catch (error) {
    if (error.code === 11000) {
      response.status(409).json({ error: "A service with this name already exists." });
      return;
    }
    next(error);
  }
}

export async function updateService(request, response, next) {
  try {
    const updates = {};
    if (typeof request.body.name === "string") updates.name = cleanText(request.body.name);
    if (typeof request.body.description === "string") updates.description = cleanText(request.body.description);
    if (typeof request.body.category === "string") updates.category = cleanText(request.body.category) || "General";
    if (typeof request.body.active === "string" || typeof request.body.active === "boolean") {
      updates.active = request.body.active === true || request.body.active === "true";
    }
    if (request.body.displayOrder !== undefined) {
      updates.displayOrder = Number(request.body.displayOrder) || 0;
    }
    if (request.file) updates.imageUrl = `/uploads/${request.file.filename}`;
    else if (typeof request.body.imageUrl === "string") updates.imageUrl = cleanText(request.body.imageUrl);
    if (typeof request.body.icon === "string") updates.icon = cleanText(request.body.icon);

    if (!updates.name) {
      const existing = await Service.findById(request.params.id);
      if (!existing) {
        response.status(404).json({ error: "Service not found." });
        return;
      }
    }

    const service = await Service.findByIdAndUpdate(request.params.id, updates, { returnDocument: "after", runValidators: true });
    if (!service) {
      response.status(404).json({ error: "Service not found." });
      return;
    }
    response.json({ service });
  } catch (error) {
    if (error.code === 11000) {
      response.status(409).json({ error: "A service with this name already exists." });
      return;
    }
    next(error);
  }
}

export async function updateServiceStatus(request, response, next) {
  try {
    const active = request.body.active === true || request.body.active === "true";
    const service = await Service.findByIdAndUpdate(request.params.id, { active }, { returnDocument: "after", runValidators: true });
    if (!service) {
      response.status(404).json({ error: "Service not found." });
      return;
    }
    response.json({ service });
  } catch (error) {
    next(error);
  }
}

export async function deleteService(request, response, next) {
  try {
    const service = await Service.findByIdAndDelete(request.params.id);
    if (!service) {
      response.status(404).json({ error: "Service not found." });
      return;
    }
    response.json({ message: "Service deleted successfully." });
  } catch (error) {
    next(error);
  }
}
