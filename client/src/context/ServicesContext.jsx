import { useCallback, useEffect, useState } from "react";
import ServicesContext from "./servicesContextInstance";

export function ServicesProvider({ children }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/services", { credentials: "include" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to load services.");
      setServices(Array.isArray(result.services) ? result.services : []);
    } catch (loadError) {
      setError(loadError.message || "Unable to load services.");
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(loadServices);
    const handleServicesChanged = (event) => {
      if (Array.isArray(event.detail)) setServices(event.detail);
    };
    window.addEventListener("hanamkonda-services-changed", handleServicesChanged);
    return () => window.removeEventListener("hanamkonda-services-changed", handleServicesChanged);
  }, [loadServices]);

  return (
    <ServicesContext.Provider value={{ services, setServices, loading, error, refreshServices: loadServices }}>
      {children}
    </ServicesContext.Provider>
  );
}
