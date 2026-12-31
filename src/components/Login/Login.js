import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const signIn = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    signInWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        if (userCredential) {
          navigate('/');
        }
      })
      .catch((error) => {
        setErrorMessage(error.message);
      })
      .finally(() => setLoading(false));
  };

  const register = () => {
    setErrorMessage("");
    setLoading(true);

    createUserWithEmailAndPassword(auth, email, password)
      .then((authUser) => {
        if (authUser) {
          navigate('/');
        }
      })
      .catch((error) => {
        setErrorMessage(error.message);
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
