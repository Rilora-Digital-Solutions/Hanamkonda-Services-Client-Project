import "./Services.css";

function ServiceCard({ service, selected, onSelect, onBook }) {
  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(service.name);
    }
  };

  return (
    <article
      className={`service-card${selected ? " selected" : ""}`}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={() => onSelect(service.name)}
      onKeyDown={handleKeyDown}
    >
      <div className="service-icon">
        {service.image ? <img src={service.image} alt="" /> : service.icon}
      </div>
      <h3>{service.name}</h3>
      {service.description && <p>{service.description}</p>}
      <button
        type="button"
        className="primary-button"
        onClick={(event) => {
          event.stopPropagation();
          onBook(service.name);
        }}
      >
        Book This Service
      </button>
    </article>
  );
}

export default ServiceCard;
