
import { useState } from "react";
import { Link } from "react-router-dom";

export default function JobCard({ job }) {
  const recruiter = job.recruiter || {};

  const recruiterName =
    recruiter.name || job.recruiterName || "Recruiter";

  const [imageError, setImageError] = useState(false);

  const recruiterId = recruiter._id;

  return (
    <article className="card job-card">
      <div className="job-card-top">
        <span className="badge badge-success">
          Part-time
        </span>

        <span className="job-payment">
          {job.payment || "Negotiable"}
        </span>
      </div>

      <h3 className="job-title">
        <Link to={`/jobs/${job._id}`}>
          {job.jobTitle}
        </Link>
      </h3>

      <p className="job-description">
        {job.jobDescription?.length > 130
          ? `${job.jobDescription.slice(0, 130)}...`
          : job.jobDescription}
      </p>

      <div className="job-details">
        <span>📍 {job.area || "Location not specified"}</span>
        <span>🕒 {job.time || "Flexible time"}</span>
        <span>📅 {job.day || "Flexible days"}</span>
      </div>

      <div className="job-card-footer">
        <div className="recruiter-info">
          <span className="recruiter-label">Posted by</span>

          <div className="recruiter-profile">
            {recruiter.profileImage && !imageError ? (
              <img
                src={recruiter.profileImage}
                alt={recruiterName}
                className="recruiter-avatar"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="recruiter-avatar recruiter-avatar-placeholder">
                {recruiterName.charAt(0).toUpperCase()}
              </div>
            )}

            {recruiterId ? (
              <Link
                to={`/users/${recruiterId}`}
                className="recruiter-name"
              >
                {recruiterName}
              </Link>
            ) : (
              <strong className="recruiter-name">
                {recruiterName}
              </strong>
            )}
          </div>
        </div>

        <Link
          to={`/jobs/${job._id}`}
          className="btn btn-primary"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}
