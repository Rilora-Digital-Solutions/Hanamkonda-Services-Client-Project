import ServiceCard from "./ServiceCard";
import "./Services.css";

function Services({ services, loading, error, onRetry, selectedService, onSelectService, onBookService }) {
  return (
    <section className="services" id="services">
      <div className="section-heading">
        <p>OUR SERVICES</p>
        <h2>A to Z Services for You</h2>
        <span>Quality work at affordable prices.</span>
      </div>

      {loading && <p className="service-state">Loading services...</p>}
      {error && (
        <div className="service-state service-state--error">
          <p>{error}</p>
          {onRetry && <button type="button" className="primary-button" onClick={onRetry}>Retry</button>}
        </div>
      )}
      {!loading && !error && services.length === 0 && (
        <p className="service-state">No active services are available right now.</p>
      )}

      <div className="service-grid">
        {services.map((service) => (
          <ServiceCard
            key={service.id ?? service.name}
            service={service}
            selected={selectedService === service.name}
            onSelect={onSelectService}
            onBook={onBookService}
          />
        ))}
      </div>

      {selectedService && (
        <div className="selected-service" role="status">
          <h3>Selected Service: {selectedService}</h3>
          <p>You selected {selectedService}. Continue with the booking form below.</p>
          <button type="button" className="primary-button" onClick={onBookService}>
            Continue Booking
          </button>
        </div>
      )}
    </section>
  );
}

export default Services;
