import { useEffect, useRef, useState } from "react";
import "./BookingForm.css";
import { approvedTricityPincodes } from "./data/approvedTricityPincodes";
import { useServices } from "./hooks/useServices";

const serviceAreas = ["Hanamkonda", "Kazipet", "Warangal"];

const emptyForm = (service = "") => ({
  name: "",
  mobile: "",
  service,
  houseNumber: "",
  locality: "",
  landmark: "",
  pincode: "",
  postOffice: "",
  district: "",
  state: "",
  city: "",
  date: "",
  requirements: "",
});

const getTodayLocal = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  return new Date(today.getTime() - offset * 60 * 1000)
    .toISOString()
    .slice(0, 10);
};

const emptyPinLookup = (pincode = "") => ({
  pincode,
  status: "idle",
  message: "",
  details: null,
  serviceArea: "",
});

function BookingForm({ selectedService }) {
  const { services } = useServices();
  const serviceNames = services.map((service) => service.name);
  const [formData, setFormData] = useState(() => emptyForm(selectedService || ""));
  const [serviceOverride, setServiceOverride] = useState(null);
  const [errors, setErrors] = useState({});
  const [pinLookup, setPinLookup] = useState(() => emptyPinLookup());
  const [lookupAttempt, setLookupAttempt] = useState(0);
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const serviceValue = serviceOverride?.source === selectedService
    ? serviceOverride.value
    : selectedService || formData.service;
  const displayedPinLookup = /^\d{6}$/.test(formData.pincode)
    ? pinLookup.pincode === formData.pincode
      ? pinLookup
      : { ...emptyPinLookup(formData.pincode), status: "loading", message: "Checking PIN code…" }
    : emptyPinLookup(formData.pincode);

  useEffect(() => {
    const pincode = formData.pincode;
    if (!/^\d{6}$/.test(pincode) || approvedTricityPincodes[pincode]) {
      return undefined;
    }

    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 8000);

    const verifyPincode = async () => {
      try {
        const response = await fetch(`/api/pincode/${pincode}`, { signal: controller.signal });
        if (controller.signal.aborted) return;

        const result = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok || !Array.isArray(result?.postOffices) || result.postOffices.length === 0) {
          setPinLookup({
            ...emptyPinLookup(pincode),
            status: "error",
            message: response.status === 404
              ? "Location could not be verified. Please check the PIN code and try again."
              : result?.error || "Location could not be verified. Please try again.",
          });
          return;
        }

        setPinLookup({
          ...emptyPinLookup(pincode),
          status: "unsupported",
          message: "Sorry, this location is currently outside our service coverage. We currently serve Hanamkonda, Kazipet, and Warangal.",
          details: result,
        });
        setFormData((previous) => ({
          ...previous,
          city: "",
          postOffice: result.postOffices.map((office) => office.name).filter(Boolean).join(", "),
          district: [...new Set(result.postOffices.map((office) => office.district).filter(Boolean))].join(", "),
          state: [...new Set(result.postOffices.map((office) => office.state).filter(Boolean))].join(", "),
        }));
      } catch (error) {
        if (error.name !== "AbortError" || timedOut) {
          setPinLookup({
            ...emptyPinLookup(pincode),
            status: "error",
            message: timedOut
              ? "Location lookup took too long. Please try again."
              : "Location could not be verified. Please try again.",
          });
        }
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    verifyPincode();
    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [formData.pincode, lookupAttempt]);

  const handleChange = (event) => {
    const { name } = event.target;
    let { value } = event.target;
    let detectedServiceArea = "";

    if (name === "mobile") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    if (name === "pincode") {
      value = value.replace(/\D/g, "").slice(0, 6);
      setLookupAttempt(0);
      const approvedRecord = approvedTricityPincodes[value];
      detectedServiceArea = approvedRecord?.serviceArea || "";

      if (approvedRecord) {
        setPinLookup({
          ...emptyPinLookup(value),
          status: "approved",
          message: "Great! We provide services in your location.",
          details: {
            pincode: value,
            postOffices: approvedRecord.postOffices.map((name) => ({
              name,
              district: approvedRecord.district,
              state: approvedRecord.state,
            })),
          },
          serviceArea: detectedServiceArea,
        });
      } else if (/^\d{6}$/.test(value)) {
        setPinLookup({
          ...emptyPinLookup(value),
          status: "loading",
          message: "Looking up postal location…",
        });
      } else {
        setPinLookup(emptyPinLookup(value));
      }
    }

    if (name === "service") {
      setServiceOverride({ source: selectedService, value });
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "pincode" && approvedTricityPincodes[value]
        ? {
            city: detectedServiceArea,
            postOffice: approvedTricityPincodes[value].postOffices.join(", "),
            district: approvedTricityPincodes[value].district,
            state: approvedTricityPincodes[value].state,
          }
        : name === "pincode"
          ? { city: "", postOffice: "", district: "", state: "" }
          : {}),
    }));
    setErrors((previous) => ({
      ...previous,
      [name]: "",
      ...(name === "pincode" ? { city: "" } : {}),
    }));
    setNotice("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const nextErrors = {};
    const trimmedName = formData.name.trim();
    if (!/^[\p{L}][\p{L}\s.'-]{1,}$/u.test(trimmedName)) {
      nextErrors.name = "Enter a valid name with at least two characters.";
    }
    if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      nextErrors.mobile = "Enter a valid 10-digit Indian mobile number.";
    }
    if (!serviceNames.includes(serviceValue)) {
      nextErrors.service = "Please select a service.";
    }
    if (!/^\d{6}$/.test(formData.pincode)) {
      nextErrors.pincode = "Enter a valid 6-digit PIN code.";
    } else if (!approvedTricityPincodes[formData.pincode]
      || pinLookup.pincode !== formData.pincode
      || pinLookup.status !== "approved") {
      nextErrors.pincode = "Bookings are accepted only for approved Hanamkonda, Kazipet, and Warangal PIN codes.";
    }
    if (!serviceAreas.includes(formData.city)
      || (approvedTricityPincodes[formData.pincode]?.serviceArea
        && approvedTricityPincodes[formData.pincode].serviceArea !== formData.city)) {
      nextErrors.city = "Choose the service area for your address.";
    }
    if (formData.houseNumber.trim().length < 1) {
      nextErrors.houseNumber = "Enter your house or flat number.";
    }
    if (formData.locality.trim().length < 3) {
      nextErrors.locality = "Enter your street or locality (at least 3 characters).";
    }
    if (!formData.date) {
      nextErrors.date = "Select a preferred service date.";
    } else if (formData.date < getTodayLocal()) {
      nextErrors.date = "The preferred date cannot be in the past.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setNotice("");
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setErrors({});
    setNotice("");

    const idempotencyKey = `booking-${crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`}`;

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({ ...formData, service: serviceValue }),
      });
      const result = await response.json();

      if (!response.ok) {
        setNotice(result.error || "Your booking could not be submitted. Please try again.");
        return;
      }

      setNotice(
        `Your booking request was submitted successfully. Booking ID: ${result.booking?.bookingId || "Confirmed"}`,
      );
    } catch {
      setNotice("We could not contact the booking server. Please check your connection and try again.");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const fieldError = (name) => errors[name]
    ? <span className="field-error" id={`${name}-error`}>{errors[name]}</span>
    : null;

  return (
    <section className="booking-section" id="book-service">
      <div className="booking-container">
        <div className="booking-heading">
          <span className="booking-tag">QUICK &amp; EASY</span>
          <h2>Book a Service</h2>
          <p>
            Select your required service and share your details.
            Our team will contact you shortly.
          </p>
        </div>

        <form className="booking-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              autoComplete="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
              required
            />
            {fieldError("name")}
          </div>

          <div className="form-group">
            <label htmlFor="mobile">Mobile Number</label>
            <input
              type="tel"
              id="mobile"
              name="mobile"
              autoComplete="tel-national"
              inputMode="numeric"
              placeholder="Enter your 10-digit mobile number"
              value={formData.mobile}
              onChange={handleChange}
              aria-invalid={Boolean(errors.mobile)}
              aria-describedby={errors.mobile ? "mobile-error" : undefined}
              required
            />
            {fieldError("mobile")}
          </div>

          <div className="form-group">
            <label htmlFor="service">Select Service</label>
            <select
              id="service"
              name="service"
              value={serviceValue}
              onChange={handleChange}
              aria-invalid={Boolean(errors.service)}
              aria-describedby={errors.service ? "service-error" : undefined}
              required
            >
              <option value="">Choose a service</option>
              {serviceNames.map((serviceName) => (
                <option key={serviceName} value={serviceName}>{serviceName}</option>
              ))}
            </select>
            {fieldError("service")}
          </div>

          <div className="form-group">
            <label htmlFor="date">Preferred Service Date</label>
            <input
              type="date"
              id="date"
              name="date"
              autoComplete="off"
              min={getTodayLocal()}
              value={formData.date}
              onChange={handleChange}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? "date-error" : undefined}
              required
            />
            {fieldError("date")}
          </div>

          <div className="form-group">
            <label htmlFor="houseNumber">House / Flat Number</label>
            <input
              type="text"
              id="houseNumber"
              name="houseNumber"
              autoComplete="address-line1"
              placeholder="e.g. H. No. 12-3-45"
              value={formData.houseNumber}
              onChange={handleChange}
              aria-invalid={Boolean(errors.houseNumber)}
              aria-describedby={errors.houseNumber ? "houseNumber-error" : undefined}
              required
            />
            {fieldError("houseNumber")}
          </div>

          <div className="form-group">
            <label htmlFor="locality">Street / Locality</label>
            <input
              type="text"
              id="locality"
              name="locality"
              autoComplete="address-line2"
              placeholder="Enter your street or locality"
              value={formData.locality}
              onChange={handleChange}
              aria-invalid={Boolean(errors.locality)}
              aria-describedby={errors.locality ? "locality-error" : undefined}
              required
            />
            {fieldError("locality")}
          </div>

          <div className="form-group">
            <label htmlFor="landmark">Landmark <span>(optional)</span></label>
            <input
              type="text"
              id="landmark"
              name="landmark"
              autoComplete="off"
              placeholder="Nearby landmark"
              value={formData.landmark}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="pincode">Enter Your PIN Code</label>
            <input
              type="text"
              id="pincode"
              name="pincode"
              autoComplete="postal-code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="Enter your 6-digit PIN code"
              value={formData.pincode}
              onChange={handleChange}
              aria-invalid={Boolean(errors.pincode)
                || ["unsupported", "error"].includes(displayedPinLookup.status)}
              aria-describedby={errors.pincode ? "pincode-feedback pincode-error" : "pincode-feedback"}
              required
            />
            {fieldError("pincode")}
            <p
              className={`pin-feedback pin-feedback--${displayedPinLookup.status}`}
              id="pincode-feedback"
              role="status"
              aria-live="polite"
            >
              {formData.pincode.length > 0 && formData.pincode.length < 6
                ? "Please enter a valid 6-digit PIN code."
                : displayedPinLookup.message}
            </p>
            {displayedPinLookup.status === "error" && /^\d{6}$/.test(formData.pincode) && (
              <button
                type="button"
                className="pin-retry"
                onClick={() => setLookupAttempt((attempt) => attempt + 1)}
              >
                Retry location lookup
              </button>
            )}
            {displayedPinLookup.details && (
              <div className={`detected-location detected-location--${displayedPinLookup.status}`}>
                <h3>Detected Location</h3>
                <dl>
                  <div>
                    <dt>Post Office / Locality</dt>
                    <dd>
                      {[...new Set(displayedPinLookup.details.postOffices.map((office) => office.name))].join(", ")}
                    </dd>
                  </div>
                  <div>
                    <dt>District</dt>
                    <dd>
                      {[...new Set(displayedPinLookup.details.postOffices.map((office) => office.district).filter(Boolean))].join(", ") || "Not provided"}
                    </dd>
                  </div>
                  <div>
                    <dt>State</dt>
                    <dd>
                      {[...new Set(displayedPinLookup.details.postOffices.map((office) => office.state).filter(Boolean))].join(", ") || "Not provided"}
                    </dd>
                  </div>
                </dl>
                {displayedPinLookup.status === "approved" && !displayedPinLookup.serviceArea && (
                  <p className="coverage-note">
                    This PIN is approved. Select your City / Area manually; automatic city assignment needs the confirmed PIN-to-city map.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="city">City / Area</label>
            <select
              id="city"
              name="city"
              autoComplete="address-level2"
              value={formData.city}
              onChange={handleChange}
              aria-invalid={Boolean(errors.city)}
              aria-describedby={errors.city ? "city-error" : undefined}
              required
            >
              <option value="">Choose your service area</option>
              {serviceAreas.map((area) => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
            {fieldError("city")}
          </div>

          <div className="form-group full-width">
            <label htmlFor="requirements">Additional Requirements <span>(optional)</span></label>
            <textarea
              id="requirements"
              name="requirements"
              placeholder="Describe your service requirements"
              value={formData.requirements}
              onChange={handleChange}
              rows={3}
            />
          </div>

          <button type="submit" className="booking-submit" disabled={isSubmitting}>
            {isSubmitting ? "Checking details…" : "Book a Service"}
          </button>

          {notice && <p className="booking-notice" role="status">{notice}</p>}
        </form>
      </div>
    </section>
  );
}

export default BookingForm;
