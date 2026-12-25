
import { useState } from "react";

function Sidebar({
  chats = [],
  activeChat,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
  creatingChat = false,
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredChats = chats.filter((chat) =>
    (chat.title || "")
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase())
  );

  const handleNewChatClick = () => {
    if (creatingChat) return;

    if (typeof onNewChat === "function") {
      onNewChat();
    } else {
      console.error("New Chat handler is not connected.");
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-heading">
        <div className="sidebar-section-icon">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3a9 9 0 0 0-9 9v6a2 2 0 0 0 2 2h2v-8H5" />
            <path d="M12 3a9 9 0 0 1 9 9v6a2 2 0 0 1-2 2h-2v-8h2" />
            <path d="M9 20h6" />
          </svg>
        </div>

        <div>
          <h2>Workspace</h2>
          <span>Your AI conversations</span>
        </div>
      </div>

      {/* New Chat */}
      <button
        type="button"
        className="new-chat-btn"
        onClick={handleNewChatClick}
        disabled={creatingChat}
      >
        {creatingChat ? (
          <>
            <span className="sidebar-spinner"></span>
            Creating...
          </>
        ) : (
          <>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            New Chat
          </>
        )}
      </button>

      {/* Search */}
      <div className="sidebar-search">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m16 16 4 4" />
        </svg>

        <input
          type="text"
          placeholder="Search conversations..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Search conversations"
        />

        {searchTerm && (
          <button
            type="button"
            className="clear-search-btn"
            onClick={() => setSearchTerm("")}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      {/* Conversation Heading */}
      <div className="sidebar-list-heading">
        <h3>Recent Conversations</h3>
        <span>{filteredChats.length}</span>
      </div>

      {/* Chat List */}
      <div className="chat-list">
        {filteredChats.map((chat) => (
          <div
            key={chat.id}
            className={`chat-list-item ${
              String(activeChat) === String(chat.id) ? "active" : ""
            }`}
          >
            <button
              type="button"
              className="chat-title-btn"
              onClick={() => onSelectChat?.(chat.id)}
              title={chat.title}
            >
              <svg
                className="chat-item-icon"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
              </svg>

              <span>{chat.title}</span>
            </button>

            <div className="chat-actions">
              <button
                type="button"
                className="chat-action-btn"
                title="Rename conversation"
                aria-label={`Rename ${chat.title}`}
                onClick={() => onRenameChat?.(chat.id)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m16 4 4 4" />
                  <path d="M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" />
                </svg>
              </button>

              <button
                type="button"
                className="chat-action-btn delete-action"
                title="Delete conversation"
                aria-label={`Delete ${chat.title}`}
                onClick={() => onDeleteChat?.(chat.id)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="m19 6-1 14H6L5 6" />
                  <path d="M10 11v5M14 11v5" />
                </svg>
              </button>
            </div>
          </div>
        ))}

        {filteredChats.length === 0 && (
          <div className="sidebar-empty">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
            </svg>

            <p>
              {searchTerm
                ? "No conversations found"
                : "No conversations yet"}
            </p>

            <span>
              {searchTerm
                ? "Try another search term."
                : "Start a new chat to begin."}
            </span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <span className="sidebar-status-dot"></span>
        AI Assistant Ready
      </div>
    </aside>
  );
}

export default Sidebar;
