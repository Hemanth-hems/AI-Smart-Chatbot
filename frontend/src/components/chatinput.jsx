
import { useState, useRef, useEffect } from "react";

function ChatInput({
  onSend,
  onFileSelect,
  disabled = false,
  draftMessage,
  onDraftConsumed,
}) {
  const [message, setMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  // Handle suggested prompts.
  useEffect(() => {
    if (!draftMessage?.text) return;

    setMessage(draftMessage.text);

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
        textareaRef.current.style.height =
          `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
        textareaRef.current.focus();
      }
    });

    onDraftConsumed?.();
  }, [draftMessage]);

  // Send message.
  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || disabled || !onSend) return;

    try {
      await onSend(trimmedMessage);
      setMessage("");

      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    } catch (error) {
      console.error("Message sending failed:", error);
    }
  };

  // Enter to send.
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Resize textarea.
  const handleChange = (e) => {
    setMessage(e.target.value);

    e.target.style.height = "auto";
    e.target.style.height =
      `${Math.min(e.target.scrollHeight, 150)}px`;
  };

  // Voice input.
  const handleVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported. Please use Chrome or Edge.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event) => {
      let transcript = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        transcript += event.results[i][0].transcript;
      }

      setMessage((previous) =>
        previous
          ? `${previous} ${transcript}`
          : transcript
      );
    };

    recognition.onerror = (event) => {
      console.error("Voice recognition error:", event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (error) {
      console.error("Unable to start voice input:", error);
      setIsRecording(false);
    }
  };

  // Stop recording when component unmounts.
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  // File selection.
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedExtensions = [".pdf", ".docx", ".txt"];
    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      alert("Please select a PDF, DOCX or TXT file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
    onFileSelect?.(file);

    e.target.value = "";
  };

  // Remove selected file.
  const handleRemoveFile = () => {
    setSelectedFile(null);
    onFileSelect?.(null);
  };

  return (
    <div className="chat-input-container">

      {selectedFile && (
        <div className="selected-file">
          <span>{selectedFile.name}</span>

          <button
            type="button"
            onClick={handleRemoveFile}
            aria-label="Remove selected file"
          >
            ×
          </button>
        </div>
      )}

      <form
        className="chat-input-area"
        onSubmit={handleSubmit}
      >

        {/* Message Icon */}
        <div className="chat-input-icon">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
          </svg>
        </div>

        {/* Message Input */}
        <textarea
          ref={textareaRef}
          rows={1}
          placeholder="Message AI Smart Chatbot..."
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          aria-label="Type your message"
        />

        {/* File Upload */}
        <button
          type="button"
          className="chat-attachment-btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          aria-label="Attach file"
          title="Attach PDF, DOCX or TXT"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m21.4 11.1-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" />
          </svg>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          hidden
          onChange={handleFileChange}
          disabled={disabled}
        />

        {/* Voice Input */}
        <button
          type="button"
          className={`chat-voice-btn ${isRecording ? "recording" : ""}`}
          onClick={handleVoiceInput}
          disabled={disabled}
          aria-label={isRecording ? "Stop voice input" : "Start voice input"}
          title={isRecording ? "Stop recording" : "Voice input"}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="9" y="2" width="6" height="12" rx="3" />
            <path d="M5 10a7 7 0 0 0 14 0" />
            <path d="M12 17v5" />
            <path d="M8 22h8" />
          </svg>
        </button>

        {/* Send Button */}
        <button
          type="submit"
          className="chat-send-btn"
          disabled={disabled || !message.trim()}
          aria-label="Send message"
          title="Send message"
        >
          {disabled ? (
            <span className="send-spinner"></span>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 19V5" />
              <path d="m5 12 7-7 7 7" />
            </svg>
          )}
        </button>

      </form>

      {/* Input Footer */}
      <div className="chat-input-footer">
        <span>
          <kbd>Enter</kbd> to send
          <span className="shortcut-divider">·</span>
          <kbd>Shift + Enter</kbd> for new line
        </span>

        <span className="character-count">
          {message.length} characters
        </span>
      </div>

    </div>
  );
}

export default ChatInput;
