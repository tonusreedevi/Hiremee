
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="modern-footer">
      <div className="container">
        <div className="footer-main">

          {/* Brand Section */}
          <div className="footer-brand">
            <h2>HireMe<span>.</span></h2>

            <p>
              Your next opportunity starts here.
              Discover flexible part-time jobs, build
              experience, and connect with opportunities
              designed for students.
            </p>

            <Link to="/jobs" className="footer-cta">
              Explore Opportunities →
            </Link>
          </div>

          {/* Explore */}
          <div className="footer-column">
            <h3>Explore</h3>
            <Link to="/">Home</Link>
            <Link to="/jobs">Find Jobs</Link>
            <Link to="/add-job">Post a Job</Link>
          </div>

          {/* Account */}
          <div className="footer-column">
            <h3>Your Account</h3>
            <Link to="/login">Login</Link>
            <Link to="/signup">Create Account</Link>
            <Link to="/profile">My Profile</Link>
            <Link to="/my-interactions">My Applications</Link>
          </div>

          {/* About */}
          <div className="footer-column footer-about">
            <h3>About HireMe</h3>
            <p>
              We help students discover part-time
              opportunities that fit their schedules
              while helping recruiters connect with
              motivated young talent.
            </p>
          </div>

        </div>

        <div className="footer-divider"></div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} HireMe.
            All rights reserved.
          </p>

          <p className="footer-bottom-message">
            Built for students. Designed for opportunities.
          </p>
        </div>
      </div>
    </footer>
  );
}
