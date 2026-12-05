
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="logo">
          HireMe
        </Link>

        <nav>
          <ul className="nav-links">
            <li>
              <NavLink to="/" end>
                Home
              </NavLink>
            </li>

            <li>
              <NavLink to="/jobs">
                Find Jobs
              </NavLink>
            </li>

            {user && (
              <>
                <li>
                  <NavLink to="/add-job">
                    Post a Job
                  </NavLink>
                </li>

                <li>
                  <NavLink to="/my-jobs">
                    My Jobs
                  </NavLink>
                </li>

                <li>
                  <NavLink to="/my-interactions">
                    My Interactions
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </nav>

        <div className="nav-actions">
          {loading ? null : user ? (
            <>
              <Link to="/profile" className="btn btn-outline">
                {user.name || "Profile"}
              </Link>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">
                Login
              </Link>

              <Link to="/signup" className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
