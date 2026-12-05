
import { useEffect, useState } from "react";

import { api } from "../services/api";
import JobCard from "../components/JobCard";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const data = await api.get("/jobs");
        setJobs(data.jobs || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const filteredJobs = jobs.filter((job) => {
    const searchText = search.toLowerCase();

    return (
      job.jobTitle?.toLowerCase().includes(searchText) ||
      job.area?.toLowerCase().includes(searchText) ||
      job.jobDescription?.toLowerCase().includes(searchText)
    );
  });

  return (
    <section className="section">
      <div className="container">
        <div className="jobs-page-header">
          <div>
            <h1 className="section-title">Find Part-time Jobs</h1>
            <p className="section-subtitle">
              Discover opportunities that fit your schedule.
            </p>
          </div>

          <div className="jobs-search">
            <input
              type="search"
              className="form-control"
              placeholder="Search by title, location..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="text-center">Loading jobs...</p>
        ) : error ? (
          <p className="form-error text-center">{error}</p>
        ) : filteredJobs.length === 0 ? (
          <p className="text-center text-muted">
            No matching jobs found.
          </p>
        ) : (
          <>
            <p className="jobs-count">
              {filteredJobs.length} job
              {filteredJobs.length !== 1 ? "s" : ""} found
            </p>

            <div className="jobs-grid">
              {filteredJobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
