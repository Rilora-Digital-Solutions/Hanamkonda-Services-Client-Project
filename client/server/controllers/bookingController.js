import Booking, { bookingStatus } from "../models/Booking.js";
import Service from "../models/Service.js";
import { approvedTricityPincodes } from "../utils/approvedPincodes.js";
import { generateBookingId } from "../utils/bookingId.js";
import { cleanText } from "../utils/sanitize.js";

function validateBooking(body) {
  const booking = {
    name: cleanText(body.name),
    mobile: cleanText(body.mobile),
    service: cleanText(body.service),
    houseNumber: cleanText(body.houseNumber),
    locality: cleanText(body.locality),
    landmark: cleanText(body.landmark),
    pincode: cleanText(body.pincode),
    postOffice: cleanText(body.postOffice),
    district: cleanText(body.district),
    state: cleanText(body.state),
    city: cleanText(body.city),
    date: cleanText(body.date),
    requirements: cleanText(body.requirements),
  };

  if (!/^[\p{L}][\p{L}\s.'-]{1,}$/u.test(booking.name)) return [400, "Enter a valid full name.", null];
  if (!/^[6-9]\d{9}$/.test(booking.mobile)) return [400, "Enter a valid 10-digit Indian mobile number.", null];
  if (!booking.service) return [400, "Select a service.", null];
  if (!/^[0-9]{6}$/.test(booking.pincode)) return [400, "Enter a valid 6-digit PIN code.", null];
  if (!approvedTricityPincodes.has(booking.pincode)) return [400, "The PIN code is outside the current service area.", null];
  if (!["Hanamkonda", "Kazipet", "Warangal"].includes(booking.city)) return [400, "Select a valid service city.", null];
  if (!booking.houseNumber) return [400, "House or flat number is required.", null];
  if (booking.locality.length < 3) return [400, "Street or locality is required.", null];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(booking.date)) return [400, "Select a valid preferred date.", null];

  const today = new Date().toISOString().slice(0, 10);
  if (booking.date < today) return [400, "Preferred date cannot be in the past.", null];

  return [null, null, booking];
}

export async function createBooking(request, response, next) {
  try {
    const [statusCode, message, booking] = validateBooking(request.body);
    if (message) {
      response.status(statusCode).json({ error: message });
      return;
    }

    const activeService = await Service.findOne({ name: booking.service, active: true });
    if (!activeService) {
      response.status(400).json({ error: "The selected service is unavailable." });
      return;
    }

    const idempotencyKey = String(request.headers["x-idempotency-key"] || "");
    if (idempotencyKey) {
      const existing = await Booking.findOne({ idempotencyKey });
      if (existing) {
        response.status(200).json({ booking: existing, duplicate: true });
        return;
      }
    }

    let bookingId = generateBookingId();
    while (await Booking.exists({ bookingId })) bookingId = generateBookingId();

    const saved = await Booking.create({
      ...booking,
      bookingId,
      idempotencyKey,
      serviceSnapshot: {
        serviceId: activeService._id,
        name: activeService.name,
        description: activeService.description,
        imageUrl: activeService.imageUrl,
      },
    });

    response.status(201).json({ booking: saved, duplicate: false });
  } catch (error) {
    next(error);
  }
}

export async function listBookings(request, response, next) {
  try {
    const page = Math.max(1, Number(request.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(request.query.limit || 20)));
    const filter = {};

    if (request.query.status && bookingStatus.includes(request.query.status)) filter.status = request.query.status;
    if (request.query.service) filter.service = request.query.service;
    if (request.query.date) filter.date = request.query.date;

    if (request.query.search) {
      const search = String(request.query.search).trim();
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { mobile: { $regex: search, $options: "i" } },
        { bookingId: { $regex: search, $options: "i" } },
      ];
    }

    const [bookings, total] = await Promise.all([
      Booking.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Booking.countDocuments(filter),
    ]);

    response.json({ bookings, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
}

export async function getBooking(request, response, next) {
  try {
    const booking = await Booking.findById(request.params.id);
    if (!booking) {
      response.status(404).json({ error: "Booking not found." });
      return;
    }
    response.json({ booking });
  } catch (error) {
    next(error);
  }
}

export async function updateBooking(request, response, next) {
  try {
    const updates = {};
    if (request.body.status && bookingStatus.includes(request.body.status)) updates.status = request.body.status;
    if (typeof request.body.adminNotes === "string") updates.adminNotes = cleanText(request.body.adminNotes);

    const booking = await Booking.findByIdAndUpdate(request.params.id, updates, { returnDocument: "after", runValidators: true });
    if (!booking) {
      response.status(404).json({ error: "Booking not found." });
      return;
    }
    response.json({ booking });
  } catch (error) {
    next(error);
  }
}

export async function deleteBooking(request, response, next) {
  try {
    const booking = await Booking.findByIdAndDelete(request.params.id);
    if (!booking) {
      response.status(404).json({ error: "Booking not found." });
      return;
    }
    response.json({ message: "Booking deleted successfully." });
  } catch (error) {
    next(error);
  }
}

export async function dashboardStats(request, response, next) {
  try {
    const [totalBookings, newBookings, confirmedBookings, completedBookings, totalActiveServices] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: "New" }),
      Booking.countDocuments({ status: "Confirmed" }),
      Booking.countDocuments({ status: "Completed" }),
      Service.countDocuments({ active: true }),
    ]);

    response.json({
      totalBookings,
      newBookings,
      confirmedBookings,
      completedBookings,
      totalActiveServices,
    });
  } catch (error) {
    next(error);
  }
}
