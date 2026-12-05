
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
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-text">
            <span className="hero-tag">
              Opportunities for students
            </span>

            <h1>
              Find the right part-time job.
              <span> Build your future.</span>
            </h1>

            <p>
              Discover flexible job opportunities, connect with
              recruiters, and earn while continuing your studies.
            </p>

            <div className="hero-actions">
              <Link to="/jobs" className="btn btn-primary">
                Explore Jobs
              </Link>

              <Link to="/signup" className="btn btn-outline">
                Get Started
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-visual-card">
              <span className="hero-visual-icon">💼</span>
              <h3>Your next opportunity starts here.</h3>
              <p>Flexible work. Real experience. New possibilities.</p>
            </div>
          </div>
        </div>
      </section>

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
