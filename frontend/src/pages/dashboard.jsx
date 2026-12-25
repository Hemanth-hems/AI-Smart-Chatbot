
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/navbar";
import { getChats, createChat } from "../services/chatservice";

import "../styles/dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creatingChat, setCreatingChat] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Load conversations.
  const loadChats = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getChats();
      setChats(data.chats || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load conversations. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login", { replace: true });
      return;
    }

    loadChats();
  }, [navigate, loadChats]);

  // Create a new conversation.
  const startChat = async () => {
    if (creatingChat) return;

    setCreatingChat(true);
    setError("");

    try {
      const data = await createChat("New Chat");

      if (!data.chat?.id) {
        throw new Error("Chat ID was not received.");
      }

      navigate(`/chat?id=${data.chat.id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to create a new conversation."
      );
    } finally {
      setCreatingChat(false);
    }
  };

  return (
    <div className="dashboard-page">
      <Navbar />

      <main className="dashboard-content">

        {/* Welcome Header */}
        <section className="dashboard-heading">
          <div className="dashboard-welcome">
            <span className="dashboard-eyebrow">
              YOUR AI WORKSPACE
            </span>

            <h1>
              Hello, <span>{user.name || "User"}</span>
              <span className="welcome-wave"> 👋</span>
            </h1>

            <p>
              Welcome back! What would you like to explore today?
            </p>
          </div>

          <button
            type="button"
            className="primary-btn dashboard-new-btn"
            onClick={startChat}
            disabled={creatingChat}
          >
            {creatingChat ? (
              <>
                <span className="dashboard-spinner"></span>
                Creating...
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                New Conversation
              </>
            )}
          </button>
        </section>

        {/* Error Message */}
        {error && (
          <div className="dashboard-error" role="alert">
            <span>{error}</span>

            <button
              type="button"
              onClick={loadChats}
              disabled={loading}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 7v5h-5" />
                <path d="M4 17v-5h5" />
                <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12" />
                <path d="M18.4 15a7 7 0 0 1-11.6 2L4 12" />
              </svg>
              Retry
            </button>
          </div>
        )}

        {/* Dashboard Statistics */}
        <section className="dashboard-stats">

          <div className="stat-card">
            <div className="stat-icon conversations-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
              </svg>
            </div>

            <div>
              <span>Total Conversations</span>
              <h2>{loading ? "—" : chats.length}</h2>
              <small>Your saved chats</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon assistant-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="4" y="7" width="16" height="13" rx="4" />
                <path d="M12 3v4M9 13h.01M15 13h.01M9 17h6" />
              </svg>
            </div>

            <div>
              <span>AI Assistant</span>
              <h2>Active</h2>
              <small>Ready to assist you</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon platform-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="3" />
                <path d="M3 9h18M8 4v5" />
                <path d="m10 14 2 2 4-4" />
              </svg>
            </div>

            <div>
              <span>Platform</span>
              <h2>AI Chat</h2>
              <small>Intelligent conversations</small>
            </div>
          </div>

        </section>

        {/* Recent Conversations */}
        <section className="recent-section">

          <div className="recent-heading">
            <div>
              <span className="dashboard-eyebrow">
                YOUR ACTIVITY
              </span>
              <h2>Recent Conversations</h2>
              <p>Continue where you left off.</p>
            </div>

            {chats.length > 0 && (
              <button
                type="button"
                className="view-all-btn"
                onClick={() => navigate("/chat")}
              >
                View All
                <span>→</span>
              </button>
            )}
          </div>

          {loading ? (
            <div className="dashboard-loading">
              <span className="dashboard-spinner"></span>
              Loading conversations...
            </div>
          ) : chats.length === 0 ? (
            <div className="empty-dashboard">

              <div className="empty-dashboard-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                </svg>
              </div>

              <h3>No conversations yet</h3>
              <p>
                Start your first AI conversation and explore
                what your assistant can do.
              </p>

              <button
                type="button"
                className="primary-btn"
                onClick={startChat}
                disabled={creatingChat}
              >
                {creatingChat ? "Creating..." : "Start Chatting"}
                <span>→</span>
              </button>

            </div>
          ) : (
            <div className="dashboard-chat-list">
              {chats.map((chat) => (
                <button
                  type="button"
                  key={chat.id}
                  className="dashboard-chat-item"
                  aria-label={`Open conversation ${chat.title}`}
                  onClick={() =>
                    navigate(`/chat?id=${chat.id}`)
                  }
                >
                  <span className="dashboard-chat-icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                    </svg>
                  </span>

                  <span className="dashboard-chat-title">
                    {chat.title || "New Chat"}
                  </span>

                  <span className="dashboard-chat-open">
                    Open
                    <span>→</span>
                  </span>
                </button>
              ))}
            </div>
          )}

        </section>

        {/* Bottom Tip */}
        <div className="dashboard-tip">
          <span>✦</span>
          <p>
            <strong>Quick tip:</strong> Ask your AI assistant to
            explain concepts, write code, or brainstorm ideas.
          </p>
        </div>

      </main>
    </div>
  );
}

export default Dashboard;
