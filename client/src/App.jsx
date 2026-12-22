import { useEffect, useState } from "react";
import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import Services from "./components/Services/Services";
import About from "./components/About/About";
import BookingForm from "./components/Booking/BookingForm";
import SideServicePanels from "./components/SideServicePanels/SideServicePanels";
import Footer from "./components/Footer/Footer";
import { useServices } from "./hooks/useServices";
import AdminDashboard from "./components/Admin/AdminDashboard";
import "./App.css";

function App() {
  const [selectedService, setSelectedService] = useState("");
  const [theme, setTheme] = useState(() => {
    const savedTheme = window.localStorage.getItem("hts-theme");
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const [showBackToTop, setShowBackToTop] = useState(false);
  const { services, loading, error, refreshServices } = useServices();

  const activeSelectedService = services.some(
    (service) => service.name === selectedService
  )
    ? selectedService
    : "";

  const scrollToBooking = () => {
    document.getElementById("book-service")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleServiceSelection = (serviceName) => {
    setSelectedService(serviceName);
  };

  const handleBookService = (serviceName) => {
    if (serviceName) {
      setSelectedService(serviceName);
    }
    scrollToBooking();
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("hts-theme", theme);
  }, [theme]);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 420);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.classList.add("page-loaded");

    const revealItems = document.querySelectorAll(
      ".hero, .section-heading, .service-card, .about, .booking-heading, .booking-form, .footer"
    );

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealItems.forEach((item) => item.classList.add("revealed"));
      return undefined;
    }

    revealItems.forEach((item) => item.classList.add("reveal-ready"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px" }
    );

    revealItems.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);

  if (window.location.pathname.startsWith("/admin")) {
    return <AdminDashboard />;
  }

  return (
    <div className="website-layout">
      <SideServicePanels services={services} direction="up" />

      <main className="website">
        <Navbar
          onBookService={scrollToBooking}
          theme={theme}
          onToggleTheme={() => setTheme((current) => current === "dark" ? "light" : "dark")}
        />
        <Hero
          onExploreServices={() =>
            document.getElementById("services")?.scrollIntoView({
              behavior: "smooth",
            })
          }
        />
        <Services
          services={services}
          loading={loading}
          error={error}
          onRetry={refreshServices}
          selectedService={activeSelectedService}
          onSelectService={handleServiceSelection}
          onBookService={handleBookService}
        />
        <About />
        <BookingForm selectedService={activeSelectedService} />
        <Footer />
      </main>

      <SideServicePanels services={services} direction="down" />

      <button
        type="button"
        className={`back-to-top${showBackToTop ? " back-to-top--visible" : ""}`}
        aria-label="Back to top"
        title="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <span aria-hidden="true">↑</span>
      </button>
    </div>
  );
}

export default App;
