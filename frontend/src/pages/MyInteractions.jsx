
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../services/api";

export default function MyInteractions() {
  const [applications, setApplications] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInteractions = async () => {
      try {
        const [applicationData, commentData] = await Promise.all([
          api.get("/applications/my"),
          api.get("/comments/my"),
        ]);

        setApplications(applicationData.applications || []);
        setComments(commentData.comments || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInteractions();
  }, []);

  if (loading) {
    return (
      <section className="section text-center">
        Loading your interactions...
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">My Interactions</h1>
        <p className="section-subtitle">
          Track your job applications and manage your comments.
        </p>

        {error && <p className="form-error">{error}</p>}

        <div className="interaction-section">
          <h2 className="interaction-title">My Applications</h2>

          {applications.length === 0 ? (
            <div className="card empty-state">
              <p>You haven't applied for any jobs yet.</p>
              <Link to="/jobs" className="btn btn-primary">
                Explore Jobs
              </Link>
            </div>
          ) : (
            <div className="interaction-list">
              {applications.map((application) => {
                const job = application.job || {};

                return (
                  <article className="card interaction-card" key={application._id}>
                    <div>
                      <h3>
                        {job.jobTitle ||
                          application.jobTitle ||
                          "Job Application"}
                      </h3>

                      <p className="text-muted">
                        {job.area || application.area || "Location not available"}
                      </p>

                      <span className="badge badge-pending">
                        {application.status || "pending"}
                      </span>
                    </div>

                    {(job._id || application.jobId) && (
                      <Link
                        to={`/jobs/${job._id || application.jobId}`}
                        className="btn btn-outline"
                      >
                        View Job
                      </Link>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div className="interaction-section">
          <h2 className="interaction-title">My Comments</h2>

          {comments.length === 0 ? (
            <div className="card empty-state">
              <p>You haven't posted any comments yet.</p>
              <Link to="/jobs" className="btn btn-primary">
                Browse Jobs
              </Link>
            </div>
          ) : (
            <div className="interaction-list">
              {comments.map((comment) => (
                <article className="card interaction-card" key={comment._id}>
                  <div>
                    <p>{comment.comment || comment.text}</p>

                    <span className="text-muted">
                      {comment.jobTitle || "Job discussion"}
                    </span>
                  </div>

                  {(comment.jobId || comment.job?._id) && (
                    <Link
                      to={`/jobs/${comment.jobId || comment.job._id}`}
                      className="btn btn-outline"
                    >
                      View Discussion
                    </Link>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
