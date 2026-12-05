
import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";

import "./AuthPages.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const roleNames = {
  student: "Student",
  canteen: "Canteen",
  admin: "Admin",
};

function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isSignup = location.pathname === "/signup";

  const selectedRole = isSignup
    ? "student"
    : (searchParams.get("role") || "student").toLowerCase();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    location.state?.successMessage || ""
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const endpoint = isSignup ? "register" : "login";

      const response = await fetch(`${API_URL}/api/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          isSignup
            ? { name, email, password }
            : { email, password }
        ),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Something went wrong.");
      }

      const { user, token } = result.data;

      if (!user) {
        throw new Error("User details were not received from the server.");
      }

      if (user.role?.toLowerCase() !== selectedRole) {
        throw new Error(
          `This account is registered as ${
            roleNames[user.role] || user.role
          }. Please select the correct login option.`
        );
      }

      // Registration: create the account without logging in.
      if (isSignup) {
        setPassword("");

        navigate("/login?role=student", {
          replace: true,
          state: {
            successMessage: "Account created successfully! Please log in.",
          },
        });

        return;
      }

      if (!token) {
        throw new Error("Authentication token was not received.");
      }

      // Clear any previous session before saving the new one.
      localStorage.removeItem("grabbit_token");
      localStorage.removeItem("grabbit_user");

      // Save the new session before navigating.
      localStorage.setItem("grabbit_token", token);
      localStorage.setItem("grabbit_user", JSON.stringify(user));

      const destinations = {
        student: "/student",
        canteen: "/canteen",
        admin: "/admin",
      };

      navigate(destinations[user.role.toLowerCase()] || "/", {
        replace: true,
      });

    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-backdrop" />

      <Link to="/" className="auth-back-link">
        <ArrowLeft size={17} /> Back to home
      </Link>

      <section className="auth-card">
        <Link to="/" className="auth-brand">
          <img src="/src/assets/grabbit-logo.png" alt="Grabbit" />
        </Link>

        <div className="auth-heading">
          <span className="eyebrow">
            {isSignup
              ? "JOIN GRABBIT"
              : `WELCOME BACK, ${selectedRole.toUpperCase()}`}
          </span>

          <h1>
            {isSignup ? "Create your account" : "Let's get you in."}
          </h1>

          <p>
            {isSignup
              ? "Create your student account and start ordering."
              : `Log in to continue to your ${
                  roleNames[selectedRole] || "account"
                } space.`}
          </p>
        </div>

        {!isSignup && (
          <div className="auth-role-label">
            <span className="role-dot" />
            {roleNames[selectedRole] || "Student"} login
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {isSignup && (
            <label>
              Full name
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                required
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Password
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                placeholder={
                  isSignup ? "At least 8 characters" : "Enter your password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                maxLength={72}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          {error && <div className="auth-error">{error}</div>}

          {success && <div className="auth-success">{success}</div>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isSignup
                ? "Create account"
                : "Log in"}

            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="auth-switch">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <Link to="/login?role=student">Log in</Link>
            </>
          ) : selectedRole === "student" ? (
            <>
              New to Grabbit?{" "}
              <Link to="/signup">Create an account</Link>
            </>
          ) : (
            <span>Need access? Contact your administrator.</span>
          )}
        </div>
      </section>

      <p className="auth-footer">
        © {new Date().getFullYear()} Grabbit · Skip the Queue. Grab Your Food.
      </p>
    </main>
  );
}

export default AuthPage;
