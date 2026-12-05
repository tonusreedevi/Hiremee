
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../services/api";

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState({});
  const [applicantLoading, setApplicantLoading] = useState(false);
  const [applicantError, setApplicantError] = useState("");

  const [updatingId, setUpdatingId] = useState(null);

  const fetchMyJobs = async () => {
    try {
      const data = await api.get("/jobs/my");
      setJobs(data.jobs || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const getInitial = (name) => {
    return name?.trim()?.charAt(0)?.toUpperCase() || "U";
  };

  const handleDelete = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/jobs/${jobId}`);

      setJobs((previousJobs) =>
        previousJobs.filter((job) => job._id !== jobId)
      );

      if (selectedJob === jobId) {
        setSelectedJob(null);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleViewApplicants = async (jobId) => {
    if (selectedJob === jobId) {
      setSelectedJob(null);
      setApplicantError("");
      return;
    }

    setSelectedJob(jobId);
    setApplicantError("");

    if (applicants[jobId]) return;

    setApplicantLoading(true);

    try {
      const data = await api.get(`/applications/job/${jobId}`);

      setApplicants((previous) => ({
        ...previous,
        [jobId]: data.applications || [],
      }));
    } catch (err) {
      setApplicantError(err.message);
    } finally {
      setApplicantLoading(false);
    }
  };

  const handleStatusChange = async (applicationId, jobId, status) => {
    setUpdatingId(applicationId);
    setApplicantError("");

    try {
      await api.patch(
        `/applications/${applicationId}/status`,
        { status }
      );

      setApplicants((previous) => ({
        ...previous,
        [jobId]: previous[jobId].map((application) =>
          application._id === applicationId
            ? { ...application, status }
            : application
        ),
      }));
    } catch (err) {
      setApplicantError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-heading">
          <div>
            <h1 className="section-title">My Jobs</h1>
            <p className="section-subtitle">
              Manage your posted jobs and applicants.
            </p>
          </div>

          <Link to="/add-job" className="btn btn-primary">
            + Post a Job
          </Link>
        </div>

        {loading ? (
          <p className="text-center">Loading your jobs...</p>
        ) : error ? (
          <p className="form-error text-center">{error}</p>
        ) : jobs.length === 0 ? (
          <div className="empty-state card">
            <h3>You haven't posted any jobs yet.</h3>
            <p className="text-muted">
              Publish your first opportunity to get started.
            </p>

            <Link to="/add-job" className="btn btn-primary">
              Post Your First Job
            </Link>
          </div>
        ) : (
          <div className="my-jobs-list">
            {jobs.map((job) => (
              <article className="card my-job-card" key={job._id}>
                <div className="my-job-info">
                  <h3>{job.jobTitle}</h3>
                  <p className="text-muted">
                    {job.area} · {job.payment}
                  </p>
                </div>

                <div className="my-job-actions">
                  <Link
                    to={`/jobs/${job._id}`}
                    className="btn btn-outline"
                  >
                    View
                  </Link>

                  <Link
                    to={`/edit-job/${job._id}`}
                    className="btn btn-outline"
                  >
                    Edit
                  </Link>

                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => handleViewApplicants(job._id)}
                  >
                    {selectedJob === job._id
                      ? "Hide Applicants"
                      : "View Applicants"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleDelete(job._id)}
                  >
                    Delete
                  </button>
                </div>

                {selectedJob === job._id && (
                  <div className="applicants-section">
                    <hr />

                    <h3>Applicants</h3>

                    {applicantLoading ? (
                      <p>Loading applicants...</p>
                    ) : applicantError ? (
                      <p className="form-error">{applicantError}</p>
                    ) : !applicants[job._id] ||
                      applicants[job._id].length === 0 ? (
                      <p className="text-muted">
                        No one has applied for this job yet.
                      </p>
                    ) : (
                      <div className="applicants-list">
                        {applicants[job._id].map((application) => {
                          const applicant = application.applicant;
                          const applicantId =
                            applicant?._id || application.applicantId;

                          return (
                            <div
                              className="applicant-card"
                              key={application._id}
                            >
                              <div className="applicant-main">
                                <div className="applicant-avatar">
                                  {applicant?.profileImage ? (
                                    <img
                                      src={applicant.profileImage}
                                      alt={applicant.name || "Applicant"}
                                      onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                      }}
                                    />
                                  ) : (
                                    <span>
                                      {getInitial(applicant?.name)}
                                    </span>
                                  )}
                                </div>

                                <div className="applicant-details">
                                  <h4>
                                    {applicant?.name || "Unknown Applicant"}
                                  </h4>

                                  {applicant?.university && (
                                    <p className="text-muted">
                                      {applicant.university}
                                    </p>
                                  )}

                                  {applicant?.department && (
                                    <p className="text-muted">
                                      {applicant.department}
                                    </p>
                                  )}

                                  <p className="text-muted">
                                    {applicant?.email ||
                                      "Email not available"}
                                  </p>

                                  <p>
                                    Status:{" "}
                                    <strong
                                      className={`application-status status-${application.status}`}
                                    >
                                      {application.status}
                                    </strong>
                                  </p>

                                  <p className="text-muted">
                                    Applied:{" "}
                                    {application.createdAt
                                      ? new Date(
                                          application.createdAt
                                        ).toLocaleDateString()
                                      : "Not available"}
                                  </p>
                                </div>
                              </div>

                              <div className="applicant-actions">
                                {applicantId && (
                                  <Link
                                    to={`/users/${applicantId}`}
                                    className="btn btn-outline"
                                  >
                                    View Details
                                  </Link>
                                )}

                                {application.status === "pending" && (
                                  <>
                                    <button
                                      type="button"
                                      className="btn btn-accent"
                                      disabled={
                                        updatingId === application._id
                                      }
                                      onClick={() =>
                                        handleStatusChange(
                                          application._id,
                                          job._id,
                                          "accepted"
                                        )
                                      }
                                    >
                                      {updatingId === application._id
                                        ? "Updating..."
                                        : "Accept"}
                                    </button>

                                    <button
                                      type="button"
                                      className="btn btn-danger"
                                      disabled={
                                        updatingId === application._id
                                      }
                                      onClick={() =>
                                        handleStatusChange(
                                          application._id,
                                          job._id,
                                          "rejected"
                                        )
                                      }
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
