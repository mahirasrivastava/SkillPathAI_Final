import React, { useState } from "react";
import axios from "axios";
import "./AIRoadmap.css";
import { API_BASE_URL } from "../config";
import RoadmapCard from "../components/RoadmapCard";
import LoadingSpinner from "../components/LoadingSpinner";
import Navbar from "../components/Navbar";
import Footer from "./Footer";

export default function AIRoadmap() {
  const [goal, setGoal] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [roadmap, setRoadmap] = useState("");
  const [loading, setLoading] = useState(false);

  const generateRoadmap = async () => {
    if (!goal) {
      alert("Please enter your career goal.");
      return;
    }

    try {
      setLoading(true);

      // Get JWT token
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login first.");
        return;
      }

      // ==========================
      // STEP 1 : Generate AI Roadmap
      // ==========================
      const res = await axios.post(
        `${API_BASE_URL}/api/ai/generate-roadmap`,
        {
          goal,
          level,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Show roadmap on screen
      setRoadmap(res.data.roadmap);

      // ==========================
      // STEP 2 : Save Roadmap
      // ==========================
      await axios.post(
        `${API_BASE_URL}/api/roadmap`,
        {
          goal,
          skillLevel: level,
          roadmap: res.data.roadmap,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("✅ Roadmap saved successfully!");

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
          "Failed to generate roadmap."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="roadmap-page">
      <Navbar />

      <h1>
        Generate Your{" "}
        <span className="gradient-text">
          AI Roadmap
        </span>
      </h1>

      <p className="subtitle">
        Let AI generate a personalized learning roadmap based on your career
        goal and current skill level.
      </p>

      <div className="roadmap-form">

        <input
          type="text"
          placeholder="Example: Frontend Developer"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
        />

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
        >
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>

        <button onClick={generateRoadmap}>
          🚀 Generate AI Roadmap
        </button>

      </div>

      {loading && <LoadingSpinner />}

      {!loading && roadmap && (
        <div className="roadmap-result">
          <RoadmapCard roadmap={roadmap} goal={goal} level={level} />
        </div>
      )}

      <Footer/>
    </div>
  );
}
