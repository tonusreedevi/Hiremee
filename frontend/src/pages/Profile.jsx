
import { useEffect, useState } from "react";

import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

const emptyEducation = {
  institution: "",
  degree: "",
  field: "",
  startYear: "",
  endYear: "",
  description: "",
};

const emptyExperience = {
  company: "",
  position: "",
  location: "",
  startDate: "",
  endDate: "",
  description: "",
};

const initialProfile = {
  name: "",
  email: "",
  phone: "",
  location: "",
  university: "",
  department: "",
  about: "",
  profileImage: "",
  resumeUrl: "",
  skills: [],
  education: [],
  experience: [],
};

export default function Profile() {
  const { user, setUser } = useAuth();

  const [profile, setProfile] = useState(initialProfile);
  const [form, setForm] = useState(initialProfile);

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [skillInput, setSkillInput] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [previewError, setPreviewError] = useState(false);
  const [profileImageError, setProfileImageError] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await api.get("/profile");
        const fetched = data.user || data.profile || user || {};

        const normalized = {
          ...initialProfile,
          ...fetched,
          skills: Array.isArray(fetched.skills) ? fetched.skills : [],
          education: Array.isArray(fetched.education)
            ? fetched.education
            : [],
          experience: Array.isArray(fetched.experience)
            ? fetched.experience
            : [],
        };

        setProfile(normalized);
        setForm(normalized);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "profileImage") {
      setPreviewError(false);
    }
  };

  const startEditing = () => {
    setForm({
      ...profile,
      skills: [...profile.skills],
      education: [...profile.education],
      experience: [...profile.experience],
    });

    setPreviewError(false);
    setEditing(true);
    setMessage("");
    setError("");
  };

  const cancelEditing = () => {
    setForm(profile);
    setEditing(false);
    setSkillInput("");
    setPreviewError(false);
    setError("");
    setMessage("");
  };

  const addSkill = () => {
    const value = skillInput.trim();

    if (!value) return;

    const exists = form.skills.some((skill) => {
      const name = typeof skill === "string" ? skill : skill.name;
      return name?.toLowerCase() === value.toLowerCase();
    });

    if (exists) {
      setError("This skill has already been added.");
      return;
    }

    setForm((previous) => ({
      ...previous,
      skills: [...previous.skills, { name: value }],
    }));

    setSkillInput("");
    setError("");
  };

  const removeSkill = (index) => {
    setForm((previous) => ({
      ...previous,
      skills: previous.skills.filter((_, i) => i !== index),
    }));
  };

  const addEducation = () => {
    setForm((previous) => ({
      ...previous,
      education: [...previous.education, { ...emptyEducation }],
    }));
  };

  const updateEducation = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      education: previous.education.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeEducation = (index) => {
    setForm((previous) => ({
      ...previous,
      education: previous.education.filter((_, i) => i !== index),
    }));
  };

  const addExperience = () => {
    setForm((previous) => ({
      ...previous,
      experience: [...previous.experience, { ...emptyExperience }],
    }));
  };

  const updateExperience = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      experience: previous.experience.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeExperience = (index) => {
    setForm((previous) => ({
      ...previous,
      experience: previous.experience.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    const imageUrl = form.profileImage.trim();

    if (imageUrl) {
      try {
        const parsedUrl = new URL(imageUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid image URL");
        }
      } catch {
        setError("Please enter a valid image URL starting with https:// or http://.");
        return;
      }

      if (previewError) {
        setError("This image URL could not load. Please use another image URL.");
        return;
      }
    }

    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone,
        location: form.location,
        university: form.university,
        department: form.department,
        about: form.about,
        profileImage: imageUrl,
        resumeUrl: form.resumeUrl.trim(),
        skills: form.skills,
        education: form.education,
        experience: form.experience,
      };

      const data = await api.put("/profile", payload);

      const updated = {
        ...profile,
        ...payload,
        ...(data.user || data.profile || {}),
      };

      setProfile(updated);
      setForm(updated);
      setUser(updated);
      setProfileImageError(false);
      setEditing(false);
      setMessage("Profile updated successfully.");
      setSkillInput("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="section text-center">
        Loading profile...
      </section>
    );
  }

  const displayName = profile.name || "Your Name";
  const avatarLetter = displayName.charAt(0).toUpperCase();

  const skillName = (skill) =>
    typeof skill === "string" ? skill : skill.name;

  return (
    <section className="section">
      <div className="container profile-page">

        {error && <p className="form-error">{error}</p>}
        {message && <p className="profile-success">{message}</p>}

        {!editing ? (
          <>
            <div className="card profile-view-header">
              <div className="profile-view-cover" />

              <div className="profile-view-main">
                {profile.profileImage && !profileImageError ? (
                  <img
                    src={profile.profileImage}
                    alt={displayName}
                    className="profile-view-avatar"
                    onError={() => setProfileImageError(true)}
                  />
                ) : (
                  <div className="profile-view-avatar profile-avatar-placeholder">
                    {avatarLetter}
                  </div>
                )}

                <div className="profile-view-identity">
                  <h1>{displayName}</h1>

                  <p className="profile-view-subtitle">
                    {profile.department || "Student"}
                    {profile.university
                      ? ` at ${profile.university}`
                      : ""}
                  </p>

                  <p className="text-muted">
                    {profile.location || "Location not added"}
                  </p>

                  {profile.email && (
                    <p className="text-muted">{profile.email}</p>
                  )}
                </div>

                <button
                  type="button"
                  className="btn btn-primary profile-edit-button"
                  onClick={startEditing}
                >
                  Edit Details
                </button>
              </div>
            </div>

            <div className="card profile-view-card">
              <h2>About Me</h2>
              <p className="profile-view-text">
                {profile.about || "You haven't added your bio yet."}
              </p>
            </div>

            <div className="card profile-view-card">
              <h2>Contact Information</h2>

              <div className="profile-view-grid">
                <div>
                  <span>Phone</span>
                  <p>{profile.phone || "Not added"}</p>
                </div>

                <div>
                  <span>Email</span>
                  <p>{profile.email || "Not added"}</p>
                </div>

                <div>
                  <span>Location</span>
                  <p>{profile.location || "Not added"}</p>
                </div>

                <div>
                  <span>University</span>
                  <p>{profile.university || "Not added"}</p>
                </div>

                <div>
                  <span>Department</span>
                  <p>{profile.department || "Not added"}</p>
                </div>
              </div>
            </div>

            <div className="card profile-view-card">
              <h2>Skills</h2>

              {profile.skills.length > 0 ? (
                <div className="profile-skills-list">
                  {profile.skills.map((skill, index) => (
                    <span className="profile-skill-tag" key={index}>
                      {skillName(skill)}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-muted">No skills added yet.</p>
              )}
            </div>

            <div className="card profile-view-card">
              <h2>Education</h2>

              {profile.education.length > 0 ? (
                profile.education.map((item, index) => (
                  <div className="profile-view-entry" key={index}>
                    <h3>{item.degree || "Education"}</h3>
                    <p className="profile-entry-institution">
                      {item.institution || "Institution not added"}
                    </p>
                    {item.field && <p>{item.field}</p>}

                    <p className="text-muted">
                      {[item.startYear, item.endYear]
                        .filter(Boolean)
                        .join(" - ")}
                    </p>

                    {item.description && <p>{item.description}</p>}
                  </div>
                ))
              ) : (
                <p className="text-muted">No education added yet.</p>
              )}
            </div>

            <div className="card profile-view-card">
              <h2>Work Experience</h2>

              {profile.experience.length > 0 ? (
                profile.experience.map((item, index) => (
                  <div className="profile-view-entry" key={index}>
                    <h3>{item.position || "Position"}</h3>

                    <p className="profile-entry-institution">
                      {item.company || "Organization not added"}
                    </p>

                    {item.location && <p>{item.location}</p>}

                    <p className="text-muted">
                      {[item.startDate, item.endDate]
                        .filter(Boolean)
                        .join(" - ")}
                    </p>

                    {item.description && <p>{item.description}</p>}
                  </div>
                ))
              ) : (
                <p className="text-muted">
                  No work experience added yet.
                </p>
              )}
            </div>

            <div className="card profile-view-card">
              <h2>Resume / CV</h2>

              {profile.resumeUrl ? (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  View Resume
                </a>
              ) : (
                <p className="text-muted">No resume added yet.</p>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="profile-edit-heading">
              <h1>Edit Professional Profile</h1>
              <p className="text-muted">
                Update your information and professional background.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="card profile-card">
                <h2>Basic Information</h2>

                <div className="profile-photo-area">
                  {form.profileImage.trim() && !previewError ? (
                    <img
                      src={form.profileImage.trim()}
                      alt="Profile preview"
                      className="profile-avatar-preview"
                      onError={() => setPreviewError(true)}
                    />
                  ) : (
                    <div className="profile-avatar-placeholder">
                      {form.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  )}

                  <div className="form-group profile-photo-input">
                    <label>Profile Image URL</label>
                    <input
                      type="url"
                      name="profileImage"
                      className="form-control"
                      value={form.profileImage}
                      onChange={handleChange}
                      placeholder="https://example.com/photo.jpg"
                    />

                    <small>
                      Paste a direct image URL. The image preview updates automatically.
                    </small>

                    {previewError && form.profileImage.trim() && (
                      <small className="form-error">
                        Image could not be loaded. Check the URL.
                      </small>
                    )}
                  </div>
                </div>

                <div className="profile-form-grid">
                  {[
                    ["name", "Full Name"],
                    ["phone", "Phone Number"],
                    ["location", "Location"],
                    ["university", "University"],
                    ["department", "Department"],
                  ].map(([field, label]) => (
                    <div className="form-group" key={field}>
                      <label>{label}</label>
                      <input
                        name={field}
                        className="form-control"
                        value={form[field]}
                        onChange={handleChange}
                        required={field === "name"}
                      />
                    </div>
                  ))}

                  <div className="form-group">
                    <label>Email Address</label>
                    <input
                      className="form-control"
                      value={form.email}
                      disabled
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>About Me / Bio</label>
                  <textarea
                    name="about"
                    className="form-control profile-textarea"
                    value={form.about}
                    onChange={handleChange}
                    maxLength={1000}
                  />
                  <small>{form.about.length}/1000 characters</small>
                </div>
              </div>

              <div className="card profile-card">
                <h2>Skills</h2>

                <div className="skill-input-row">
                  <input
                    className="form-control"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="Enter a skill"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                  />

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={addSkill}
                  >
                    Add Skill
                  </button>
                </div>

                <div className="profile-skills-list">
                  {form.skills.map((skill, index) => (
                    <div className="profile-skill-tag" key={index}>
                      {skillName(skill)}
                      <button
                        type="button"
                        onClick={() => removeSkill(index)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card profile-card">
                <div className="profile-section-heading">
                  <h2>Education</h2>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={addEducation}
                  >
                    + Add Education
                  </button>
                </div>

                {form.education.map((item, index) => (
                  <div className="profile-entry" key={index}>
                    <div className="profile-entry-heading">
                      <h3>Education #{index + 1}</h3>
                      <button
                        type="button"
                        className="profile-remove-btn"
                        onClick={() => removeEducation(index)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="profile-form-grid">
                      {[
                        ["institution", "Institution"],
                        ["degree", "Degree"],
                        ["field", "Field of Study"],
                        ["startYear", "Start Year"],
                        ["endYear", "End Year / Expected"],
                      ].map(([field, label]) => (
                        <div className="form-group" key={field}>
                          <label>{label}</label>
                          <input
                            className="form-control"
                            value={item[field] || ""}
                            onChange={(e) =>
                              updateEducation(index, field, e.target.value)
                            }
                          />
                        </div>
                      ))}
                    </div>

                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        className="form-control"
                        value={item.description || ""}
                        onChange={(e) =>
                          updateEducation(
                            index,
                            "description",
                            e.target.value
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="card profile-card">
                <div className="profile-section-heading">
                  <h2>Work Experience</h2>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={addExperience}
                  >
                    + Add Experience
                  </button>
                </div>

                {form.experience.map((item, index) => (
                  <div className="profile-entry" key={index}>
                    <div className="profile-entry-heading">
                      <h3>Experience #{index + 1}</h3>
                      <button
                        type="button"
                        className="profile-remove-btn"
                        onClick={() => removeExperience(index)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="profile-form-grid">
                      {[
                        ["company", "Company"],
                        ["position", "Position"],
                        ["location", "Location"],
                        ["startDate", "Start Date"],
                        ["endDate", "End Date"],
                      ].map(([field, label]) => (
                        <div className="form-group" key={field}>
                          <label>{label}</label>
                          <input
                            className="form-control"
                            value={item[field] || ""}
                            onChange={(e) =>
                              updateExperience(index, field, e.target.value)
                            }
                          />
                        </div>
                      ))}
                    </div>

                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        className="form-control"
                        value={item.description || ""}
                        onChange={(e) =>
                          updateExperience(
                            index,
                            "description",
                            e.target.value
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="card profile-card">
                <h2>Resume / CV</h2>

                <div className="form-group">
                  <label>Resume URL</label>
                  <input
                    type="url"
                    name="resumeUrl"
                    className="form-control"
                    value={form.resumeUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/resume.pdf"
                  />
                </div>
              </div>

              <div className="profile-save-area">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={cancelEditing}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
