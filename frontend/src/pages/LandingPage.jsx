
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShoppingBag,
  ChefHat,
  ShieldCheck,
  Clock3,
} from "lucide-react";

import "./AuthPages.css";

const roles = [
  {
    title: "Student",
    description: "Explore the menu, order your favourites and skip the queue.",
    icon: ShoppingBag,
    role: "student",
    color: "orange",
  },
  {
    title: "Canteen",
    description: "Manage food items, availability and incoming orders.",
    icon: ChefHat,
    role: "canteen",
    color: "green",
  },
  {
    title: "Admin",
    description: "Manage the platform and oversee canteen operations.",
    icon: ShieldCheck,
    role: "admin",
    color: "purple",
  },
];

function LandingPage() {
  return (
    <main className="landing-page">
      <nav className="landing-nav">
        <Link to="/" className="brand">
          <img src="/src/assets/grabbit-logo.png" alt="Grabbit" />
        </Link>

        <div className="nav-actions">
          <span>Already have an account?</span>
          <Link to="/login?role=student" className="nav-login">
            Log in
          </Link>
        </div>
      </nav>

      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-tag">
            <Clock3 size={15} />
            Your campus food, without the wait
          </div>

          <h1>
            Skip the queue.
            <br />
            <span>Grab your food.</span>
          </h1>

          <p>
            Your favourite campus meals are just a few clicks away.
            Order ahead, save time and make every break count.
          </p>

          <a href="#choose-role" className="hero-button">
            Get started <ArrowRight size={18} />
          </a>

          <div className="hero-note">
            <span>Fast ordering</span>
            <span>·</span>
            <span>Easy pickup</span>
            <span>·</span>
            <span>Less waiting</span>
          </div>
        </div>

        <div className="hero-visual">
          <img src="/src/assets/hero.png" alt="Grabbit food ordering" />
          <div className="hero-floating-note">
            <span className="floating-icon">✓</span>
            <div>
              <strong>Order placed!</strong>
              <small>Your food journey starts here</small>
            </div>
          </div>
        </div>
      </section>

      <section className="role-section" id="choose-role">
        <div className="section-heading">
          <span className="eyebrow">WELCOME TO GRABBIT</span>
          <h2>How would you like to continue?</h2>
          <p>Choose your space to get started.</p>
        </div>

        <div className="role-grid">
          {roles.map((item) => {
            const Icon = item.icon;

            return (
              <article className={`role-card ${item.color}`} key={item.role}>
                <div className="role-icon">
                  <Icon size={25} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <Link
                  to={`/login?role=${item.role}`}
                  className="role-link"
                >
                  Continue <ArrowRight size={17} />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <footer className="landing-footer">
        <span>© {new Date().getFullYear()} Grabbit</span>
        <span>Made for quicker campus breaks.</span>
      </footer>
    </main>
  );
}

export default LandingPage;
