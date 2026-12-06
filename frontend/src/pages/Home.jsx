
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../services/api";
import JobCard from "../components/JobCard";

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const data = await api.get("/jobs");
        setJobs(data.jobs?.slice(0, 3) || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  return (
    <>
      {/* Hero Banner */}
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-text">
            <span className="hero-tag">
              YOUR CAREER STARTS HERE
            </span>

            <h1>
              Study. Work.
              <span> Grow with HireMe.</span>
            </h1>

            <p>
              Your studies deserve a flexible schedule, and your
              ambitions deserve an opportunity. Discover student-friendly
              jobs, gain real-world experience, and earn on your own terms.
            </p>

            <div className="hero-actions">
              <Link to="/jobs" className="btn btn-primary">
                Explore Opportunities →
              </Link>

              <Link to="/signup" className="btn btn-outline">
                Join HireMe
              </Link>
            </div>

            <div className="hero-highlights">
              <div>
                <strong>Flexible</strong>
                <span>Work schedules</span>
              </div>

              <div>
                <strong>Student</strong>
                <span>Friendly jobs</span>
              </div>

              <div>
                <strong>Real</strong>
                <span>Work experience</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-visual-card">
              <span className="hero-visual-icon">🚀</span>

              <span className="hero-card-label">
                YOUR NEXT CHAPTER
              </span>

              <h3>
                Small opportunities.
                <span> Big possibilities.</span>
              </h3>

              <p>
                Turn your skills into experience and your ambition
                into achievement.
              </p>

              <div className="hero-card-bottom">
                <span>Find your opportunity</span>
                <span>↗</span>
              </div>
            </div>

            <div className="hero-floating-card">
              <span>✦</span>
              Make your move today
            </div>
          </div>
        </div>
      </section>

      {/* Latest Opportunities - unchanged */}
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <h2 className="section-title">Latest Opportunities</h2>
              <p className="section-subtitle">
                Explore recently posted part-time jobs.
              </p>
            </div>

            <Link to="/jobs" className="view-all-link">
              View all jobs →
            </Link>
          </div>

          {loading ? (
            <p className="text-center">Loading jobs...</p>
          ) : error ? (
            <p className="form-error text-center">{error}</p>
          ) : jobs.length === 0 ? (
            <p className="text-center text-muted">
              No jobs available right now.
            </p>
          ) : (
            <div className="jobs-grid">
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
