
import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function JobDetails() {
  const { id } = useParams();

  const navigate = useNavigate();
  const location = useLocation();

  const { user, loading: authLoading, isAuthenticated } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [application, setApplication] = useState(null);
  const [applicationLoading, setApplicationLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [applySuccess, setApplySuccess] = useState("");

  // Comments states
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [commentSuccess, setCommentSuccess] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Fetch job
  useEffect(() => {
    const fetchJob = async () => {
      try {
        const data = await api.get(`/jobs/${id}`);
        setJob(data.job || null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  // Fetch application status
  useEffect(() => {
    if (authLoading || !isAuthenticated) return;

    const fetchApplication = async () => {
      setApplicationLoading(true);

      try {
        const data = await api.get("/applications/my");
        const applications = data.applications || [];

        const existingApplication = applications.find((item) => {
          const applicationJobId = item.jobId || item.job?._id;
          const status = String(item.status || "").toLowerCase();

          return (
            String(applicationJobId) === String(id) &&
            status !== "cancelled" &&
            status !== "canceled"
          );
        });

        setApplication(existingApplication || null);
      } catch {
        setApplication(null);
      } finally {
        setApplicationLoading(false);
      }
    };

    fetchApplication();
  }, [id, authLoading, isAuthenticated]);

  // Fetch comments (public)
  const fetchComments = async () => {
    setCommentsLoading(true);
    setCommentError("");

    try {
      const data = await api.get(`/comments/${id}`);
      setComments(data.comments || []);
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setCommentsLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [id]);

  // Recruiter check
  const recruiterId =
    job?.recruiter?._id ||
    job?.recruiterId ||
    job?.userId;

  const currentUserId = user?._id || user?.id;

  const isRecruiter =
    recruiterId &&
    currentUserId &&
    String(recruiterId) === String(currentUserId);

  // Apply for job
  const handleApply = async () => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: location },
      });
      return;
    }

    if (isRecruiter) {
      setApplyError("You cannot apply to your own job.");
      return;
    }

    if (application) return;

    setApplying(true);
    setApplyError("");
    setApplySuccess("");

    try {
      const data = await api.post(`/applications/${id}`, {});

      setApplication(data.application || {
        status: "pending",
      });

      setApplySuccess("Your application was submitted successfully.");
    } catch (err) {
      setApplyError(err.message);
    } finally {
      setApplying(false);
    }
  };

  // Add comment
  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: location },
      });
      return;
    }

    if (!commentText.trim()) {
      setCommentError("Please write a comment.");
      return;
    }

    setSubmittingComment(true);
    setCommentError("");
    setCommentSuccess("");

    try {
      await api.post(`/comments/${id}`, {
        content: commentText.trim(),
      });

      setCommentText("");
      setCommentSuccess("Comment added successfully.");

      await fetchComments();
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setSubmittingComment(false);
    }
  };

  // Edit comment
  const handleEditComment = async (commentId) => {
    if (!editContent.trim()) {
      setCommentError("Comment cannot be empty.");
      return;
    }

    try {
      setCommentError("");

      await api.put(`/comments/${commentId}`, {
        content: editContent.trim(),
      });

      setEditingId(null);
      setEditContent("");
      setCommentSuccess("Comment updated successfully.");

      await fetchComments();
    } catch (err) {
      setCommentError(err.message);
    }
  };

  // Delete comment
  const handleDeleteComment = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    setDeletingId(commentId);
    setCommentError("");

    try {
      await api.delete(`/comments/${commentId}`);

      setComments((previous) =>
        previous.filter((comment) => comment._id !== commentId)
      );

      setCommentSuccess("Comment deleted successfully.");
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Check comment ownership
  const isCommentOwner = (comment) => {
    return (
      isAuthenticated &&
      String(comment.userId) === String(currentUserId)
    );
  };

  if (loading) {
    return (
      <section className="section text-center">
        Loading job details...
      </section>
    );
  }

  if (error || !job) {
    return (
      <section className="section container text-center">
        <p className="form-error">{error || "Job not found."}</p>

        <Link to="/jobs" className="btn btn-primary">
          Back to Jobs
        </Link>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container job-details-container">
        <Link to="/jobs" className="back-link">
          ← Back to Jobs
        </Link>

        <div className="card job-details-card">
          <div className="job-details-header">
            <div>
              <span className="badge badge-success">Part-time</span>

              <h1 className="job-details-title">
                {job.jobTitle}
              </h1>

              <p className="text-muted">
                Posted by{" "}
                {job.recruiter?.name ||
                  job.recruiterName ||
                  "Recruiter"}
              </p>
            </div>

            <h2 className="job-details-payment">
              {job.payment || "Negotiable"}
            </h2>
          </div>

          <hr />

          <h2 className="details-section-title">
            Job Description
          </h2>

          <p className="job-full-description">
            {job.jobDescription || "No description provided."}
          </p>

          <h2 className="details-section-title">
            Job Information
          </h2>

          <div className="job-information-grid">
            <div>
              <span>Location</span>
              <strong>{job.area || "Not specified"}</strong>
            </div>

            <div>
              <span>Working Time</span>
              <strong>{job.time || "Not specified"}</strong>
            </div>

            <div>
              <span>Working Days</span>
              <strong>{job.day || "Not specified"}</strong>
            </div>

            <div>
              <span>Contact Number</span>
              <strong>{job.phone || "Not specified"}</strong>
            </div>
          </div>

          <hr />

          {/* Apply Section */}
          <div className="apply-section">
            <h2 className="details-section-title">
              Apply for this Job
            </h2>

            {applyError && (
              <p className="form-error">{applyError}</p>
            )}

            {applySuccess && (
              <p className="profile-success">{applySuccess}</p>
            )}

            {isRecruiter ? (
              <p className="text-muted">
                You are the recruiter for this job.
              </p>
            ) : applicationLoading ? (
              <p className="text-muted">
                Checking your application...
              </p>
            ) : application ? (
              <p>
                Application Status:{" "}
                <strong>{application.status || "Pending"}</strong>
              </p>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleApply}
                disabled={applying || authLoading}
              >
                {applying ? "Submitting..." : "Apply Now"}
              </button>
            )}
          </div>

          <hr />

          {/* Comments Section */}
          <div className="comments-section">
            <h2 className="details-section-title">
              Comments ({comments.length})
            </h2>

            <form
              className="comment-form"
              onSubmit={handleAddComment}
            >
              <textarea
                className="form-control comment-input"
                placeholder={
                  isAuthenticated
                    ? "Write your comment..."
                    : "Login to write a comment..."
                }
                rows={4}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />

              {commentError && (
                <p className="form-error">{commentError}</p>
              )}

              {commentSuccess && (
                <p className="profile-success">{commentSuccess}</p>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submittingComment}
              >
                {submittingComment ? "Posting..." : "Post Comment"}
              </button>
            </form>

            <div className="comments-list">
              {commentsLoading ? (
                <p className="text-muted">Loading comments...</p>
              ) : commentError && comments.length === 0 ? (
                <p className="form-error">{commentError}</p>
              ) : comments.length === 0 ? (
                <p className="text-muted">
                  No comments yet. Be the first to comment!
                </p>
              ) : (
                comments.map((comment) => (
                  <article
                    className="comment-card"
                    key={comment._id}
                  >
                    <div className="comment-header">
                      <div>
                        <h4>
                          {comment.author?.name || "User"}
                        </h4>

                        <span className="comment-date">
                          {comment.createdAt
                            ? new Date(
                                comment.createdAt
                              ).toLocaleString()
                            : ""}
                        </span>
                      </div>

                      {isCommentOwner(comment) && (
                        <div className="comment-actions">
                          <button
                            type="button"
                            className="btn btn-outline"
                            onClick={() => {
                              setEditingId(comment._id);
                              setEditContent(comment.content);
                              setCommentError("");
                              setCommentSuccess("");
                            }}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="btn btn-danger"
                            disabled={deletingId === comment._id}
                            onClick={() =>
                              handleDeleteComment(comment._id)
                            }
                          >
                            {deletingId === comment._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      )}
                    </div>

                    {editingId === comment._id ? (
                      <div className="comment-edit-form">
                        <textarea
                          className="form-control"
                          rows={3}
                          value={editContent}
                          onChange={(e) =>
                            setEditContent(e.target.value)
                          }
                        />

                        <div className="comment-actions">
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() =>
                              handleEditComment(comment._id)
                            }
                          >
                            Save Changes
                          </button>

                          <button
                            type="button"
                            className="btn btn-outline"
                            onClick={() => {
                              setEditingId(null);
                              setEditContent("");
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="comment-content">
                        {comment.content}
                      </p>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
