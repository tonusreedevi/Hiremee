
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { api } from "../services/api";

export default function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    jobTitle: "",
    jobDescription: "",
    area: "",
    phone: "",
    payment: "",
    time: "",
    day: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const data = await api.get(`/jobs/${id}`);
        const job = data.job;

        if (!job) {
          throw new Error("Job not found.");
        }

        setFormData({
          jobTitle: job.jobTitle || "",
          jobDescription: job.jobDescription || "",
          area: job.area || "",
          phone: job.phone || "",
          payment: job.payment || "",
          time: job.time || "",
          day: job.day || "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      await api.put(`/jobs/${id}`, formData);
      navigate("/my-jobs");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="section text-center">
        Loading job information...
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container form-page-container">
        <div className="form-page-heading">
          <h1 className="section-title">Edit Job</h1>
          <p className="section-subtitle">
            Update the information for your job post.
          </p>
        </div>

        <form className="card job-form" onSubmit={handleSubmit}>
          {error && <p className="form-error">{error}</p>}

          <div className="form-group">
            <label htmlFor="jobTitle">Job Title</label>
            <input
              id="jobTitle"
              name="jobTitle"
              className="form-control"
              value={formData.jobTitle}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="jobDescription">Job Description</label>
            <textarea
              id="jobDescription"
              name="jobDescription"
              className="form-control"
              value={formData.jobDescription}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="area">Location / Area</label>
              <input
                id="area"
                name="area"
                className="form-control"
                value={formData.area}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Contact Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className="form-control"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="payment">Payment</label>
            <input
              id="payment"
              name="payment"
              className="form-control"
              value={formData.payment}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="time">Working Time</label>
              <input
                id="time"
                name="time"
                className="form-control"
                value={formData.time}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="day">Working Days</label>
              <input
                id="day"
                name="day"
                className="form-control"
                value={formData.day}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary form-submit"
            disabled={saving}
          >
            {saving ? "Saving Changes..." : "Update Job"}
          </button>
        </form>
      </div>
    </section>
  );
}
