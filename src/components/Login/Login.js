import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase";
import "./Login.css";

const getAuthErrorMessage = (error) => {
  switch (error?.code) {
    case "auth/invalid-email":
      return "Please enter a valid email address (e.g. name@example.com).";
    case "auth/missing-password":
      return "Please enter your password.";
    case "auth/weak-password":
      return "Password should be at least 6 characters.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";
    case "auth/too-many-requests":
      return "Too many failed attempts. Please wait a moment and try again.";
    default:
      return error?.message || "Authentication failed. Please try again.";
  }
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const validateInputs = () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address (e.g. name@example.com).");
      return null;
    }
    if (!password || password.length < 6) {
      setErrorMessage("Please enter a password (at least 6 characters).");
      return null;
    }
    return trimmedEmail;
  };

  const signIn = (e) => {
    e.preventDefault();
    setErrorMessage("");
    const trimmedEmail = validateInputs();
    if (!trimmedEmail) return;

    setLoading(true);
    signInWithEmailAndPassword(auth, trimmedEmail, password)
      .then((userCredential) => {
        if (userCredential) {
          navigate(redirectTo, { replace: true });
        }
      })
      .catch((error) => {
        setErrorMessage(getAuthErrorMessage(error));
      })
      .finally(() => setLoading(false));
  };

  const register = () => {
    setErrorMessage("");
    const trimmedEmail = validateInputs();
    if (!trimmedEmail) return;

    setLoading(true);
    createUserWithEmailAndPassword(auth, trimmedEmail, password)
      .then((authUser) => {
        if (authUser) {
          navigate(redirectTo, { replace: true });
        }
      })
      .catch((error) => {
        setErrorMessage(getAuthErrorMessage(error));
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="login">
      <Link to="/" aria-label="Return to Amazon Clone home">
        <img
          src="https://pngimg.com/uploads/amazon/amazon_PNG6.png"
          alt="Amazon"
          className="login__logo"
        />
      </Link>
      <div className="login__container">
        <h1>Sign-in</h1>

        {errorMessage && (
          <div className="login__error" role="alert">
            {errorMessage}
          </div>
        )}

        <form onSubmit={signIn}>
          <label htmlFor="login-email" className="login__label">
            E-mail
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="login-password" className="login__label">
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="submit"
            disabled={loading}
            className="login__signInButton"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p>
          By signing-in you agree to the AMAZON FAKE CLONE Conditions of Use &amp;
          Sale. Please see our Privacy Notice, Cookies Notice and Interest-Based
          Ads Notice.
        </p>

        <button
          type="button"
          disabled={loading}
          className="login__registerButton"
          onClick={register}
        >
          Create your AMAZON account
        </button>
      </div>
    </div>
  );
};

export default Login;
