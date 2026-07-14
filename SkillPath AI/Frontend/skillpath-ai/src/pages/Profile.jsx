import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../config";
import {
  Flame,
  StickyNote,
  Target,
  BarChart3,
  Mail,
  CalendarDays,
  Award,
  Map,
  CheckCircle2,
  Sparkles,
  Trophy,
  Rocket,
  Lock,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "./Footer";
import { computeStreak, getCompletedDates } from "../data/challenges";
import { loadNotes } from "../utils/notesStorage";
import {
  getRoadmapStorageKey,
  parseRoadmapTasks,
  loadCheckedState,
  computeProgress,
} from "../utils/roadmapProgress";
import "./Profile.css";

export default function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(true);
  const [roadmap, setRoadmap] = useState(null);
  const [roadmapProgress, setRoadmapProgress] = useState(0);
  const [notesCount, setNotesCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [challengesDone, setChallengesDone] = useState(0);

  useEffect(() => {
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      const storedUser = JSON.parse(localStorage.getItem("user"));
      setUser(storedUser || {});

      // Live local stats — same sources the Dashboard uses
      setStreak(computeStreak());
      setChallengesDone(getCompletedDates().length);
      setNotesCount(loadNotes().length);

      const [profileRes, roadmapRes] = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_BASE_URL}/api/roadmap`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (profileRes.status === "fulfilled") {
        setUser((prev) => ({ ...prev, ...profileRes.value.data }));
      }

      if (roadmapRes.status === "fulfilled" && roadmapRes.value.data.length > 0) {
        const latest = roadmapRes.value.data[0];
        setRoadmap(latest);

        const storageKey = getRoadmapStorageKey(
          latest.roadmap,
          latest.goal,
          latest.skillLevel
        );
        const tasks = parseRoadmapTasks(latest.roadmap);
        const checkedMap = loadCheckedState(storageKey);
        setRoadmapProgress(computeProgress(tasks, checkedMap));
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const initials = useMemo(() => {
    const name = user?.name || "";
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "SP";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }, [user]);

  const memberSince = useMemo(() => {
    if (!user?.createdAt) return null;
    return new Date(user.createdAt).toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });
  }, [user]);

  const badges = useMemo(() => {
    return [
      {
        id: "roadmap-started",
        icon: Map,
        title: "Path Finder",
        description: "Generated your first learning roadmap",
        earned: !!roadmap,
      },
      {
        id: "first-note",
        icon: StickyNote,
        title: "Note Taker",
        description: "Wrote your first note",
        earned: notesCount >= 1,
      },
      {
        id: "streak-3",
        icon: Flame,
        title: "Warming Up",
        description: "Hit a 3-day challenge streak",
        earned: streak >= 3,
      },
      {
        id: "streak-7",
        icon: Rocket,
        title: "On Fire",
        description: "Hit a 7-day challenge streak",
        earned: streak >= 7,
      },
      {
        id: "halfway",
        icon: BarChart3,
        title: "Halfway There",
        description: "Reached 50% on your roadmap",
        earned: roadmapProgress >= 50,
      },
      {
        id: "complete",
        icon: Trophy,
        title: "Roadmap Master",
        description: "Completed 100% of a roadmap",
        earned: roadmapProgress >= 100 && !!roadmap,
      },
      {
        id: "challenges-5",
        icon: CheckCircle2,
        title: "Challenge Regular",
        description: "Completed 5 daily challenges",
        earned: challengesDone >= 5,
      },
      {
        id: "challenges-15",
        icon: Award,
        title: "Challenge Champion",
        description: "Completed 15 daily challenges",
        earned: challengesDone >= 15,
      },
    ];
  }, [roadmap, notesCount, streak, roadmapProgress, challengesDone]);

  const earnedCount = badges.filter((b) => b.earned).length;

  const stats = [
    { icon: BarChart3, label: "Roadmap Progress", value: `${roadmapProgress}%` },
    { icon: Flame, label: "Current Streak", value: `${streak} Days` },
    { icon: CheckCircle2, label: "Challenges Done", value: challengesDone },
    { icon: StickyNote, label: "Notes Written", value: notesCount },
  ];

  if (loading) {
    return (
      <div className="profile-page">
        <Navbar />
        <div className="container profile-loading">Loading your profile…</div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="profile-page">
      <Navbar />

      <div className="container profile-content">
        {/* Header */}
        <div className="profile-hero card">
          <div className="profile-avatar">{initials}</div>
          <div className="profile-hero-info">
            <h2 className="text-white">{user?.name || "Learner"}</h2>
            <div className="profile-meta-row">
              <span className="profile-meta-item">
                <Mail size={14} /> {user?.email || "—"}
              </span>
              {memberSince && (
                <span className="profile-meta-item">
                  <CalendarDays size={14} /> Member since {memberSince}
                </span>
              )}
            </div>
            <div className="profile-tag-row">
              <span className="profile-tag">
                <Target size={13} /> {user?.goal || roadmap?.goal || "No goal set"}
              </span>
              <span className="profile-tag">
                <Sparkles size={13} />{" "}
                {user?.skillLevel || roadmap?.skillLevel || "Beginner"}
              </span>
            </div>
          </div>
          <Link to="/roadmap" className="btn btn-primary profile-hero-cta">
            Generate New Roadmap
          </Link>
        </div>

        {/* Stats strip */}
        <div className="stat-path profile-stat-path">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div className="stat-node" key={stat.label}>
                <div className="stat-node-icon">
                  <Icon size={18} />
                </div>
                <div className="stat-node-body">
                  <span className="stat-node-label">{stat.label}</span>
                  <span className="stat-node-value">{stat.value}</span>
                </div>
                {i < stats.length - 1 && <span className="stat-connector" />}
              </div>
            );
          })}
        </div>

        {/* Bento grid */}
        <div className="profile-bento">
          {/* Achievements */}
          <div className="card dashboard-card profile-badges-card">
            <div className="card-heading">
              <h5>
                <Award size={16} className="me-1" /> Achievements
              </h5>
              <span className="profile-badges-count">
                {earnedCount}/{badges.length} unlocked
              </span>
            </div>

            <div className="profile-badges-grid">
              {badges.map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    className={`profile-badge${badge.earned ? " earned" : ""}`}
                    key={badge.id}
                    title={badge.description}
                  >
                    <div className="profile-badge-icon">
                      {badge.earned ? <Icon size={20} /> : <Lock size={16} />}
                    </div>
                    <span className="profile-badge-title">{badge.title}</span>
                    <span className="profile-badge-desc">{badge.description}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Current roadmap */}
          <div className="card dashboard-card profile-roadmap-card">
            <div className="card-heading">
              <h5>
                <Map size={16} className="me-1" /> Current Roadmap
              </h5>
            </div>
            {roadmap ? (
              <>
                <p className="profile-roadmap-goal">{roadmap.goal}</p>
                <div className="profile-roadmap-bar">
                  <span
                    className="profile-roadmap-fill"
                    style={{ width: `${roadmapProgress}%` }}
                  />
                </div>
                <p className="profile-roadmap-caption">
                  {roadmapProgress}% complete · {roadmap.skillLevel || "Beginner"} level
                </p>
                <Link to="/dashboard" className="btn btn-outline-light w-100 mt-2">
                  View on Dashboard
                </Link>
              </>
            ) : (
              <div className="empty-state">
                <p>No roadmap yet.</p>
                <Link to="/roadmap" className="btn btn-primary mt-2">
                  Generate Roadmap
                </Link>
              </div>
            )}
          </div>

          {/* Account info */}
          <div className="card dashboard-card profile-account-card">
            <div className="card-heading">
              <h5>Account</h5>
            </div>
            <ul className="profile-account-list">
              <li>
                <span>Name</span>
                <span>{user?.name || "—"}</span>
              </li>
              <li>
                <span>Email</span>
                <span>{user?.email || "—"}</span>
              </li>
              <li>
                <span>Skill Level</span>
                <span>{user?.skillLevel || "Beginner"}</span>
              </li>
              <li>
                <span>Goal</span>
                <span>{user?.goal || "Not set"}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
