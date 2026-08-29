import { useState } from "react";
import { api } from "../services/api";
import "./CustomerLogin.css";

function CustomerLogin({ onClose, onLoginSuccess }) {
  const [mode, setMode] = useState("login");

  // ============================================================
  // LOGIN
  // ============================================================

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  // ============================================================
  // SIGNUP
  // ============================================================

  const [signupData, setSignupData] = useState({
    email: "",
    mobileNo: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ============================================================
  // LOGIN INPUT
  // ============================================================

  const handleLoginChange = (event) => {
    const { name, value } = event.target;

    setLoginData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  };

  // ============================================================
  // SIGNUP INPUT
  // ============================================================

  const handleSignupChange = (event) => {
    const { name, value } = event.target;

    setSignupData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  };

  // ============================================================
  // LOGIN
  // ============================================================

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!loginData.email || !loginData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      // Send email and password directly
      const data = await api.loginCustomer(loginData);

      console.log("Customer login successful:", data);

      // ========================================================
      // SAVE LOGIN INFORMATION
      // ========================================================

      if (data.token) {
        localStorage.setItem(
          "yoroCustomerToken",
          data.token
        );
      }

      if (data.customer) {
        localStorage.setItem(
          "yoroCustomer",
          JSON.stringify(data.customer)
        );
      }

      // ========================================================
      // TELL APP.JSX LOGIN SUCCEEDED
      // ========================================================

      onLoginSuccess(data);

      // ========================================================
      // CLOSE LOGIN MODAL
      // ========================================================

      onClose();

    } catch (error) {
      console.error(
        "Customer login error:",
        error
      );

      setError(
        error.message ||
          "Unable to sign in. Please check your email and password."
      );

    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // SIGNUP
  // ============================================================

  const handleSignup = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    // ==========================================================
    // VALIDATE FIELDS
    // ==========================================================

    if (
      !signupData.email ||
      !signupData.mobileNo ||
      !signupData.address ||
      !signupData.password ||
      !signupData.confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }

    // ==========================================================
    // PASSWORD LENGTH
    // ==========================================================

    if (signupData.password.length < 6) {
      setError(
        "Password must be at least 6 characters."
      );
      return;
    }

    // ==========================================================
    // CONFIRM PASSWORD
    // ==========================================================

    if (
      signupData.password !==
      signupData.confirmPassword
    ) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      // ========================================================
      // CREATE CUSTOMER
      // ========================================================

      await api.createCustomer({
        email: signupData.email,
        mobileNo: signupData.mobileNo,
        address: signupData.address,
        password: signupData.password,
      });

      setSuccess(
        "Account created successfully. You can now sign in."
      );

      // Save email before clearing the form
      const registeredEmail =
        signupData.email;

      // ========================================================
      // CLEAR SIGNUP FORM
      // ========================================================

      setSignupData({
        email: "",
        mobileNo: "",
        address: "",
        password: "",
        confirmPassword: "",
      });

      // ========================================================
      // SWITCH TO LOGIN
      // ========================================================

      setTimeout(() => {
        setMode("login");
        setSuccess("");

        setLoginData({
          email: registeredEmail,
          password: "",
        });
      }, 1200);

    } catch (error) {
      console.error(
        "Customer signup error:",
        error
      );

      setError(
        error.message ||
          "Unable to create account."
      );

    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // SWITCH MODE
  // ============================================================

  const switchMode = (newMode) => {
    setMode(newMode);
    setError("");
    setSuccess("");
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div
      className="yoro-auth-overlay"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div className="yoro-auth-modal">

        {/* ======================================================
            CLOSE BUTTON
        ====================================================== */}

        <button
          type="button"
          className="yoro-auth-close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        {/* ======================================================
            HEADER
        ====================================================== */}

        <div className="yoro-auth-eyebrow">
          YOUR ACCOUNT
        </div>

        {/* ======================================================
            LOGIN
        ====================================================== */}

        {mode === "login" ? (
          <>
            <h2>
              Welcome
              <br />
              back.
            </h2>

            <p className="yoro-auth-description">
              Sign in to continue with your Yoro order.
            </p>

            {/* ==================================================
                LOGIN FORM
            ================================================== */}

            <form
              className="yoro-auth-form"
              onSubmit={handleLogin}
            >

              {/* EMAIL */}

              <div className="yoro-auth-field">
                <label htmlFor="login-email">
                  Email
                </label>

                <input
                  id="login-email"
                  name="email"
                  type="email"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>

              {/* PASSWORD */}

              <div className="yoro-auth-field">
                <label htmlFor="login-password">
                  Password
                </label>

                <input
                  id="login-password"
                  name="password"
                  type="password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
              </div>

              {/* ERROR */}

              {error && (
                <div className="yoro-auth-error">
                  {error}
                </div>
              )}

              {/* SIGN IN */}

              <button
                type="submit"
                className="yoro-auth-submit"
                disabled={loading}
              >
                {loading
                  ? "Signing in..."
                  : "Sign in"}

                <span>→</span>
              </button>

            </form>

            {/* ==================================================
                SIGNUP LINK
            ================================================== */}

            <div className="yoro-auth-switch">
              <strong>
                New to Yoro?
              </strong>

              <button
                type="button"
                onClick={() =>
                  switchMode("signup")
                }
              >
                Create an account
              </button>

              <p>
                Your account will be used for checkout.
              </p>
            </div>
          </>
        ) : (

          /* ====================================================
             SIGNUP
          ==================================================== */

          <>
            <h2>
              Create
              <br />
              account.
            </h2>

            <p className="yoro-auth-description">
              Create your Yoro account to shop faster.
            </p>

            {/* ==================================================
                SIGNUP FORM
            ================================================== */}

            <form
              className="yoro-auth-form yoro-signup-form"
              onSubmit={handleSignup}
            >

              {/* EMAIL */}

              <div className="yoro-auth-field">
                <label htmlFor="signup-email">
                  Email
                </label>

                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  value={signupData.email}
                  onChange={handleSignupChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>

              {/* MOBILE */}

              <div className="yoro-auth-field">
                <label htmlFor="signup-mobile">
                  Mobile number
                </label>

                <input
                  id="signup-mobile"
                  name="mobileNo"
                  type="tel"
                  value={signupData.mobileNo}
                  onChange={handleSignupChange}
                  placeholder="9876543210"
                  autoComplete="tel"
                />
              </div>

              {/* ADDRESS */}

              <div className="yoro-auth-field">
                <label htmlFor="signup-address">
                  Address
                </label>

                <input
                  id="signup-address"
                  name="address"
                  type="text"
                  value={signupData.address}
                  onChange={handleSignupChange}
                  placeholder="Your delivery address"
                  autoComplete="street-address"
                />
              </div>

              {/* PASSWORD */}

              <div className="yoro-auth-field">
                <label htmlFor="signup-password">
                  Password
                </label>

                <input
                  id="signup-password"
                  name="password"
                  type="password"
                  value={signupData.password}
                  onChange={handleSignupChange}
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
                />
              </div>

              {/* CONFIRM PASSWORD */}

              <div className="yoro-auth-field">
                <label htmlFor="signup-confirm-password">
                  Confirm password
                </label>

                <input
                  id="signup-confirm-password"
                  name="confirmPassword"
                  type="password"
                  value={signupData.confirmPassword}
                  onChange={handleSignupChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                />
              </div>

              {/* ERROR */}

              {error && (
                <div className="yoro-auth-error">
                  {error}
                </div>
              )}

              {/* SUCCESS */}

              {success && (
                <div className="yoro-auth-success">
                  {success}
                </div>
              )}

              {/* CREATE ACCOUNT */}

              <button
                type="submit"
                className="yoro-auth-submit"
                disabled={loading}
              >
                {loading
                  ? "Creating account..."
                  : "Create account"}

                <span>→</span>
              </button>

            </form>

            {/* ==================================================
                LOGIN LINK
            ================================================== */}

            <div className="yoro-auth-switch">
              <strong>
                Already have an account?
              </strong>

              <button
                type="button"
                onClick={() =>
                  switchMode("login")
                }
              >
                Sign in
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default CustomerLogin;