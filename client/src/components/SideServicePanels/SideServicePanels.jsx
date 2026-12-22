import "./SideServicePanels.css";

function ServiceCard({ service }) {
  return (
    <article className="side-service-card">
      <div className="side-service-card__visual">
        {service.image ? (
          <img src={service.image} alt="" loading="lazy" />
        ) : (
          <span aria-hidden="true">{service.icon || "✦"}</span>
        )}
      </div>
      <h2>{service.name}</h2>
      {service.description && <p>{service.description}</p>}
    </article>
  );
}

function ServiceLoop({ services, duplicate = false }) {
  return (
    <div className="side-service-group" aria-hidden={duplicate || undefined}>
      {services.map((service) => (
        <ServiceCard
          key={`${service.id ?? service.name}-${duplicate ? "loop" : "main"}`}
          service={service}
        />
      ))}
    </div>
  );
}

function SideServicePanels({ services, direction }) {
  if (!Array.isArray(services) || services.length === 0) {
    return (
      <aside className="side-service-panel" aria-hidden="true">
        <div className="side-service-empty">Services will appear here</div>
      </aside>
    );
  }

  const duration = `${Math.max(32, Math.min(90, services.length * 7))}s`;

  return (
    <aside className="side-service-panel" aria-hidden="true">
      <div className="side-service-viewport">
        <div
          className={`side-service-track side-service-track--${direction}`}
          style={{ "--side-service-duration": duration }}
        >
          <ServiceLoop services={services} />
          <ServiceLoop services={services} duplicate />
        </div>
      </div>
    </aside>
  );
}

export default SideServicePanels;
