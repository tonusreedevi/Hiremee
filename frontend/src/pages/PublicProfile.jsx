
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import { api } from "../services/api";

export default function PublicProfile() {
  const { id } = useParams();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const data = await api.get(`/profile/public/${id}`);

        if (isMounted) {
          setProfile(data.user);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Could not load profile");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container section">
        <p>Loading profile...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="container section text-center">
        <h2>Profile Not Found</h2>
        <p>{error || "This profile is unavailable."}</p>
        <Link to="/jobs" className="btn btn-primary">
          Browse Jobs
        </Link>
      </div>
    );
  }

  const getInitial = (name) => {
    return name?.trim()?.charAt(0)?.toUpperCase() || "U";
  };

  const hasItems = (items) => {
    return Array.isArray(items) && items.length > 0;
  };

  return (
    <div className="container section profile-page">
      {/* Profile Header */}
      <section className="profile-view-header">
        <div className="profile-view-cover"></div>

        <div className="profile-view-main">
          <div className="profile-view-avatar">
            {profile.profileImage ? (
              <img
                src={profile.profileImage}
                alt={profile.name || "User"}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <span>{getInitial(profile.name)}</span>
            )}
          </div>

          <div className="profile-view-identity">
            <h1>{profile.name || "User"}</h1>

            <p>
              {[profile.department, profile.university]
                .filter(Boolean)
                .join(" • ") || "Student"}
            </p>

            {profile.location && (
              <span className="profile-location">
                {profile.location}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* About */}
      {profile.about && (
        <section className="profile-view-card">
          <h2>About</h2>
          <p className="profile-about-text">{profile.about}</p>
        </section>
      )}

      {/* Skills */}
      {hasItems(profile.skills) && (
        <section className="profile-view-card">
          <h2>Skills</h2>

          <div className="profile-skills-list">
            {profile.skills.map((skill, index) => {
              const skillName =
                typeof skill === "string" ? skill : skill.name;

              if (!skillName) return null;

              return (
                <span className="profile-skill-tag" key={index}>
                  {skillName}
                </span>
              );
            })}
          </div>
        </section>
      )}

      {/* Education */}
      {hasItems(profile.education) && (
        <section className="profile-view-card">
          <h2>Education</h2>

          {profile.education.map((item, index) => (
            <div className="profile-view-entry" key={index}>
              <h3>{item.degree || item.title || "Education"}</h3>

              {item.institution && <p>{item.institution}</p>}

              {item.field && <p>{item.field}</p>}

              {item.year && <span>{item.year}</span>}

              {item.description && <p>{item.description}</p>}
            </div>
          ))}
        </section>
      )}

      {/* Experience */}
      {hasItems(profile.experience) && (
        <section className="profile-view-card">
          <h2>Experience</h2>

          {profile.experience.map((item, index) => (
            <div className="profile-view-entry" key={index}>
              <h3>{item.position || item.title || "Experience"}</h3>

              {item.company && <p>{item.company}</p>}

              {item.duration && <span>{item.duration}</span>}

              {item.description && <p>{item.description}</p>}
            </div>
          ))}
        </section>
      )}

      {/* Resume */}
      {profile.resumeUrl && (
        <section className="profile-view-card">
          <h2>Resume / CV</h2>

          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            View Resume
          </a>
        </section>
      )}

      <div className="profile-back-link">
        <Link to="/jobs">← Back to Jobs</Link>
      </div>
    </div>
  );
}
