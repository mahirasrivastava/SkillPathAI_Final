import React, { useEffect, useState } from "react";
import "./DashBoard.css";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import { CheckCircle2, StickyNote, Sparkles, User } from "lucide-react";
import AIChatWidget from "../components/AIChatWidget";
import Footer from "./Footer";
import Navbar from "../components/Navbar";
import RoadmapCard from "../components/RoadmapCard";
import {
  getTodaysChallenge,
  isChallengeCompleted,
  markChallengeComplete,
  computeStreak,
} from "../data/challenges";
import { loadNotes } from "../utils/notesStorage";

export default function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState({});
  const [roadmap, setRoadmap] = useState(null);
  const [roadmapProgress, setRoadmapProgress] = useState(null);

  const todaysChallenge = getTodaysChallenge();
  const [challengeDone, setChallengeDone] = useState(
    isChallengeCompleted(todaysChallenge.dateKey)
  );
  const [streak, setStreak] = useState(computeStreak());
  const [recentNotes, setRecentNotes] = useState([]);

  useEffect(() => {
    loadDashboard();
    setRecentNotes(loadNotes().slice(0, 3));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const storedUser = JSON.parse(localStorage.getItem("user"));
      setUser(storedUser || {});

      const res = await axios.get(`${API_BASE_URL}/api/roadmap`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.data.length > 0) {
        setRoadmap(res.data[0]); // latest roadmap
      }
    } catch (error) {
      console.log(error);
    }
  };

  const completeChallenge = () => {
    markChallengeComplete(todaysChallenge.dateKey);
    setChallengeDone(true);
    setStreak(computeStreak());
  };

  // Real progress: from the checked roadmap tasks if we have a roadmap,
  // otherwise fall back to whatever the backend has stored.
  const progress =
    roadmapProgress !== null ? roadmapProgress : user.progress || 0;

  const stats = [
    { icon: "📈", label: "Progress", value: `${progress}%` },
    { icon: "🔥", label: "Streak", value: `${streak} Days` },
    { icon: "🎯", label: "Goal", value: roadmap?.goal || "Not set" },
    { icon: "📚", label: "Level", value: roadmap?.skillLevel || "Beginner" },
  ];

  // Ring progress math (circumference of r=54 circle)
  const ringCircumference = 2 * Math.PI * 54;
  const ringOffset = ringCircumference - (progress / 100) * ringCircumference;

  return (
    <div className="dashboard-page">
      <Navbar />

      {/* Dashboard */}
      <div className="container dashboard-content">
        <div className="dashboard-header">
          <div>
            <h2 className="text-white">Welcome back, {user?.name || "there"}! 👋</h2>
            <p className="dashboard-subtext">
              Keep learning and stay consistent with your goals.
            </p>
          </div>
          <Link to="/profile" className="btn btn-outline-light dashboard-profile-btn">
            <User size={16} className="me-1" />
            My Profile
          </Link>
        </div>

        {/* Stats path strip */}
        <div className="stat-path">
          {stats.map((stat, i) => (
            <div className="stat-node" key={stat.label}>
              <div className="stat-node-icon">{stat.icon}</div>
              <div className="stat-node-body">
                <span className="stat-node-label">{stat.label}</span>
                <span className="stat-node-value">{stat.value}</span>
              </div>
              {i < stats.length - 1 && <span className="stat-connector" />}
            </div>
          ))}
        </div>

        {/* Main Section */}
        <div className="dashboard-grid">
          {/* Roadmap */}
          <div className="dashboard-main-col">
            {roadmap ? (
              <RoadmapCard
                roadmap={roadmap.roadmap}
                goal={roadmap.goal}
                level={roadmap.skillLevel}
                onProgressChange={setRoadmapProgress}
              />
            ) : (
              <div className="card dashboard-card roadmap-card-empty">
                <div className="card-heading">
                  <h4>🗺️ AI Learning Roadmap</h4>
                </div>
                <div className="empty-state">
                  <p>No roadmap generated yet.</p>
                  <span className="empty-state-hint">
                    Tell us a skill you want to learn and we'll map the path
                    with a real, checkable checklist.
                  </span>
                  <Link to="/roadmap" className="btn btn-primary mt-3">
                    Generate Roadmap
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right Side */}
          <div className="side-column">
            {/* Progress ring */}
            <div className="card dashboard-card progress-card">
              <div className="card-heading">
                <h5>Learning Progress</h5>
              </div>

              <div className="ring-wrap">
                <svg viewBox="0 0 120 120" className="progress-ring">
                  <circle
                    className="ring-track"
                    cx="60"
                    cy="60"
                    r="54"
                  />
                  <circle
                    className="ring-fill"
                    cx="60"
                    cy="60"
                    r="54"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <div className="ring-center">
                  <span className="ring-value">{progress}%</span>
                  <span className="ring-label">complete</span>
                </div>
              </div>
              {roadmap && (
                <p className="ring-caption">
                  Based on checklist items you've checked off.
                </p>
              )}
            </div>

            {/* Daily Challenge */}
            <div className="card dashboard-card challenge-card">
              <div className="card-heading">
                <h5>⚡ Daily Challenge</h5>
                <span className="challenge-badge">{streak} day streak</span>
              </div>

              <p className="challenge-title">
                {todaysChallenge.title}{" "}
                <span className={`challenge-diff diff-${todaysChallenge.difficulty.toLowerCase()}`}>
                  {todaysChallenge.difficulty}
                </span>
              </p>

              <p className="challenge-copy">{todaysChallenge.text}</p>

              {challengeDone ? (
                <div className="challenge-done">
                  <CheckCircle2 size={16} />
                  Completed today — see you tomorrow!
                </div>
              ) : (
                <button
                  className="btn btn-success w-100"
                  onClick={completeChallenge}
                >
                  Mark Today's Challenge Complete
                </button>
              )}
            </div>

            {/* Notes preview */}
            <div className="card dashboard-card notes-preview-card">
              <div className="card-heading">
                <h5><StickyNote size={16} className="me-1" /> Notes</h5>
                <Link to="/notes" className="card-heading-action">
                  Open
                </Link>
              </div>
              {recentNotes.length === 0 ? (
                <p className="challenge-copy">
                  No notes yet. Jot down what you learn as you go.
                </p>
              ) : (
                <ul className="notes-preview-list">
                  {recentNotes.map((n) => (
                    <li key={n.id}>
                      <span className="notes-preview-title">{n.title || "Untitled"}</span>
                    </li>
                  ))}
                </ul>
              )}
              <Link to="/notes" className="btn btn-outline-light w-100 mt-2">
                + New Note
              </Link>
            </div>

            {/* Generate */}
            <div className="card dashboard-card generate-card">
              <div className="card-heading">
                <h5><Sparkles size={16} className="me-1" /> New Roadmap</h5>
              </div>
              <p className="challenge-copy">
                Want to learn a different skill? Generate a fresh path.
              </p>
              <Link to="/roadmap" className="btn btn-outline-light w-100">
                Generate
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer/>

      <AIChatWidget />
    </div>
  );
}
