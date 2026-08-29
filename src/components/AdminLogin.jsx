import { useState } from "react";
import { api } from "../services/api";

function AdminLogin({
  onClose,
  onLoginSuccess,
}) {
  const [username, setUsername] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    setError("");

    if (!username.trim()) {
      setError(
        "Username is required."
      );
      return;
    }

    if (!password.trim()) {
      setError(
        "Password is required."
      );
      return;
    }

    try {
      setLoading(true);

      const data =
        await api.loginAdmin({
          Username: username.trim(),
          Password: password,
        });

      console.log(
        "Admin login successful:",
        data
      );

      onLoginSuccess(data);
    } catch (err) {
      console.error(
        "Admin login error:",
        err
      );

      setError(
        err.message ||
          "Unable to login."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="admin-login-overlay"
      onClick={onClose}
    >
      <div
        className="admin-login-modal"
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        <button
          type="button"
          className="admin-login-close"
          onClick={onClose}
        >
          ×
        </button>

        <span className="admin-login-eyebrow">
          YORO ADMIN
        </span>

        <h2>
          Admin
          <br />
          Login.
        </h2>

        <p className="admin-login-description">
          Sign in to manage your Yoro
          store.
        </p>

        <form
          onSubmit={handleSubmit}
        >
          <div className="admin-form-group">
            <label>
              Username
            </label>

            <input
              type="text"
              value={username}
              onChange={(event) =>
                setUsername(
                  event.target.value
                )
              }
              placeholder="Enter username"
              autoComplete="username"
            />
          </div>

          <div className="admin-form-group">
            <label>
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(
                  event.target.value
                )
              }
              placeholder="Enter password"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div className="admin-login-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading
              ? "Signing in..."
              : (
                <>
                  Sign in
                  <span>→</span>
                </>
              )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;