"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setError(
          payload?.error?.message || "Either username or password is incorrect",
        );
        return;
      }

      router.push("/products");
      router.refresh();
    } catch {
      setError("Either username or password is incorrect");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="username">Username</label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          placeholder="Enter Username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          data-testid="login-username"
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          data-testid="login-password"
          required
        />
      </div>

      {error ? (
        <p className="login-error" role="alert" data-testid="login-error">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        className="login-button"
        data-testid="login-submit"
        disabled={submitting}
      >
        {submitting ? "Signing in..." : "Login"}
      </button>
    </form>
  );
}
