
import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import Loader from "./Loader";

function ChatWindow({
  messages = [],
  loading,
  onSuggestionClick,
}) {
  const bottomRef = useRef(null);

  const suggestions = [
    {
      icon: "💡",
      title: "Explain a concept",
      description: "Understand difficult topics simply.",
      prompt: "Explain a complex technical concept in simple words.",
    },
    {
      icon: "💻",
      title: "Write code",
      description: "Get help with programming.",
      prompt: "Help me write a Python program with an explanation.",
    },
    {
      icon: "✍️",
      title: "Improve writing",
      description: "Create clear and professional content.",
      prompt: "Help me write a professional email.",
    },
    {
      icon: "🚀",
      title: "Generate ideas",
      description: "Explore creative ideas and solutions.",
      prompt: "Give me some creative project ideas using AI.",
    },
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  const handleSuggestion = (prompt) => {
    if (onSuggestionClick) {
      onSuggestionClick(prompt);
    }
  };

  return (
    <div className="chat-window">
      {messages.length === 0 && !loading ? (
        <div className="welcome-screen">
          <div className="welcome-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z" />
              <path d="m19 2 .8 2.2L22 5l-2.2.8L19 8l-.8-2.2L16 5l2.2-.8L19 2Z" />
            </svg>
          </div>

          <span className="welcome-label">AI SMART CHATBOT</span>

          <h2>
            How can I help you
            <span> today?</span>
          </h2>

          <p>
            Your intelligent AI assistant is ready.
            Ask questions, explore ideas, or get help with your work.
          </p>

          <div className="suggestion-section">
            <h3>Explore what you can do</h3>

            <div className="suggestion-grid">
              {suggestions.map((item) => (
                <button
                  type="button"
                  className="suggestion-card"
                  key={item.title}
                  onClick={() => handleSuggestion(item.prompt)}
                  disabled={!onSuggestionClick}
                >
                  <span className="suggestion-icon">
                    {item.icon}
                  </span>

                  <span className="suggestion-title">
                    {item.title}
                  </span>

                  <span className="suggestion-description">
                    {item.description}
                  </span>

                  <span className="suggestion-arrow">↗</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="messages-container">
          {messages.map((message, index) => (
            <MessageBubble
              key={message.id || index}
              message={message}
            />
          ))}
        </div>
      )}

      {loading && <Loader />}

      <div ref={bottomRef} />
    </div>
  );
}

export default ChatWindow;
