import "./Footer.css";

function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer-main">
        <div className="footer-brand">
          <h2>Hanamkonda Tricity Services</h2>
          <p className="footer-tagline">Less Cost. More Work. Reliable Service.</p>
          <p className="footer-area">Serving Hanamkonda, Kazipet and Warangal.</p>
        </div>

        <nav className="footer-quicklinks" aria-label="Quick links">
          <a href="#home">Home</a>
          <a href="#services">Services</a>
          <a href="#about">About Us</a>
          <a href="#book-service">Book a Service</a>
          <a href="#contact">Contact</a>
        </nav>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Hanamkonda Tricity Services</p>
        <a className="admin-login-link" href="/admin" aria-label="Open administrator login">
          Admin Login
        </a>
        <p>
          Designed &amp; Developed by{" "}
          <strong>Rilora Digital Solutions</strong>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
