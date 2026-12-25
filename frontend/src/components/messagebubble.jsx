
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function MessageBubble({ message }) {
  const isUser = message?.role === "user";
  const content = message?.content || "";

  const [copied, setCopied] = useState(false);

  const formattedContent = content.replace(/\\([*])/g, "$1");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);

      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const timestamp = message?.created_at
    ? new Date(message.created_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div className={`message-row ${isUser ? "user-row" : "ai-row"}`}>
      <div className={`message-avatar ${isUser ? "user-avatar" : "ai-avatar"}`}>
        {isUser ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="7" width="16" height="13" rx="4" />
            <path d="M12 3v4M9 13h.01M15 13h.01M9 17h6" />
            <path d="M2 12v3M22 12v3" />
          </svg>
        )}
      </div>

      <div className="message-content-wrapper">
        <div className="message-meta">
          <span className="message-sender">
            {isUser ? "You" : "AI Assistant"}
          </span>

          {timestamp && (
            <span className="message-time">{timestamp}</span>
          )}
        </div>

        <div className={`message-bubble ${isUser ? "user-message" : "ai-message"}`}>
          {isUser ? (
            <p>{content}</p>
          ) : (
            <div className="markdown-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {formattedContent}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && content && (
          <div className="message-actions">
            <button
              type="button"
              className="copy-message-btn"
              onClick={handleCopy}
              title="Copy response"
              aria-label="Copy AI response"
            >
              {copied ? (
                <>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                  Copied
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="8" y="8" width="12" height="12" rx="2" />
                    <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
                  </svg>
                  Copy
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default MessageBubble;
