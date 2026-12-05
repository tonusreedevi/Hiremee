
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { api } from "../services/api";

export default function AddJob() {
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

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/jobs", formData);
      navigate("/my-jobs");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section">
      <div className="container form-page-container">
        <div className="form-page-heading">
          <h1 className="section-title">Post a Job</h1>
          <p className="section-subtitle">
            Share a part-time opportunity with students.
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
              placeholder="e.g. Part-time Frontend Developer"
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
              placeholder="Describe the responsibilities and requirements..."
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
                placeholder="e.g. Dhaka"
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
                placeholder="Enter contact number"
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
              placeholder="e.g. 12000 BDT per month"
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
                placeholder="e.g. 4 PM - 8 PM"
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
                placeholder="e.g. Sunday - Thursday"
                value={formData.day}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary form-submit"
            disabled={loading}
          >
            {loading ? "Publishing..." : "Publish Job"}
          </button>
        </form>
      </div>
    </section>
  );
}
