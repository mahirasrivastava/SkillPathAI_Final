import React, { useState } from "react";
import "./Login.css";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../config";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/users/login`,
        {
          email,
          password,
        }
      );

      // Save JWT Token
      localStorage.setItem("token", res.data.token);

      // Save user details (optional)
      localStorage.setItem("user", JSON.stringify(res.data.user));

      alert("Login Successful!");

      // Redirect to AI Roadmap page
      navigate("/roadmap");
    } catch (error) {
      alert(error.response?.data?.message || "Login Failed");
    }
  };

  return (
    <div className="login-form">
      <div className="card p-4 shadow" style={{ width: "400px" }}>
        <Link to="/" className="text-decoration-none brand-link">
          <h1>
            SkillPath <span className="gradient-text">AI</span>
          </h1>
        </Link>

        <h2>Welcome Back!</h2>

        <p className="mb-4 text-muted">
          Start your personalized learning journey
        </p>

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label">Email ID</label>

            <input
              type="email"
              className="form-control"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>

            <input
              type="password"
              className="form-control"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="btn btn-primary w-100" type="submit">
            Login
          </button>
        </form>

        <p className="text-center mt-3">
          Don't have an account?{" "}
          <Link to="/signup">Sign Up</Link>
        </p>
      </div>
    </div>
  );
}