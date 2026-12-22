import { useState } from "react";
import "./Navbar.css";

function Navbar({ onBookService, theme, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleBook = () => {
    closeMenu();
    onBookService();
  };

  return (
    <nav className="navbar" aria-label="Primary navigation">
      <a className="logo" href="#home" aria-label="Hanamkonda Tricity Services home">
        <span className="logo-icon" aria-hidden="true">H</span>
        <span>Hanamkonda Tricity Services</span>
      </a>

      <div className={`nav-links ${menuOpen ? "open" : ""}`}>
        <a href="#home" onClick={closeMenu}>Home</a>
        <a href="#services" onClick={closeMenu}>Services</a>
        <a href="#about" onClick={closeMenu}>About Us</a>
        <a href="#contact" onClick={closeMenu}>Contact</a>
      </div>

      <div className="nav-actions">
        <button
          type="button"
          className="theme-toggle"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          aria-pressed={theme === "dark"}
          title={theme === "dark" ? "Light mode" : "Dark mode"}
          onClick={onToggleTheme}
        >
          <span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span>
        </button>

        <button type="button" className="nav-button" onClick={handleBook}>
          Book a Service
        </button>
      </div>

      <button
        type="button"
        className={`hamburger ${menuOpen ? "open" : ""}`}
        aria-label="Toggle menu"
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span className="line" aria-hidden="true"></span>
        <span className="line" aria-hidden="true"></span>
        <span className="line" aria-hidden="true"></span>
      </button>
    </nav>
  );
}

export default Navbar;
