import heroImage from "../../assets/hero.png";
import "./Hero.css";

function Hero({ onExploreServices }) {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <p className="hero-tag">YOUR TRUSTED LOCAL SERVICE PARTNER</p>
        <h1>Every Service You Need,<span> All in One Place.</span></h1>
        <p className="hero-description">
          Affordable and reliable services for your home and business across
          Hanamkonda, Kazipet and Warangal.
        </p>
        <button type="button" className="primary-button" onClick={onExploreServices}>
          Explore Our Services →
        </button>
        <div className="locations">📍 Hanamkonda | Kazipet | Warangal</div>
      </div>

      <div className="hero-image">
        <img src={heroImage} alt="Professional home service" />
      </div>
    </section>
  );
}

export default Hero;
