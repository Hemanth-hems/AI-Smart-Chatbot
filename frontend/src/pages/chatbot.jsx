
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import ChatInput from "../components/ChatInput";

import {
  getChats,
  createChat,
  deleteChat,
  updateChat,
} from "../services/chatService";

import {
  sendMessage,
  getChatHistory,
  uploadDocument,
} from "../services/aiService";

import "../styles/chatbot.css";

function Chatbot() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedChatId = searchParams.get("id");

  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeChat, setActiveChat] = useState(null);

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [creatingChat, setCreatingChat] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [error, setError] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");
  const [draftMessage, setDraftMessage] = useState(null);

  const historyRequestRef = useRef(0);

  // Load conversations when the page opens.
  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setPageLoading(false);
      navigate("/login", { replace: true });
      return;
    }

    let isMounted = true;

    const loadInitialChats = async () => {
      setPageLoading(true);
      setError("");

      try {
        const data = await getChats();

        if (!isMounted) return;

        const chatList = data?.chats || [];
        setChats(chatList);

        // Stop page loading as soon as conversations are loaded.
        setPageLoading(false);

        if (chatList.length === 0) {
          setActiveChat(null);
          setMessages([]);
          setHistoryLoading(false);

          if (requestedChatId) {
            setSearchParams({}, { replace: true });
          }

          return;
        }

        const selectedChat =
          chatList.find(
            (chat) => String(chat.id) === String(requestedChatId)
          ) || chatList[0];

        const selectedId = selectedChat.id;

        setActiveChat(selectedId);
        setMessages([]);
        setUploadStatus("");
        setDraftMessage(null);

        if (String(requestedChatId) !== String(selectedId)) {
          setSearchParams(
            { id: String(selectedId) },
            { replace: true }
          );
        }

        const requestId = ++historyRequestRef.current;

        setHistoryLoading(true);

        try {
          const history = await getChatHistory(selectedId);

          if (
            isMounted &&
            requestId === historyRequestRef.current
          ) {
            setMessages(history?.messages || []);
          }
        } catch (err) {
          if (
            isMounted &&
            requestId === historyRequestRef.current
          ) {
            setError(
              err.response?.data?.detail ||
              err.response?.data?.message ||
              err.message ||
              "Unable to load chat history."
            );
          }
        } finally {
          if (
            isMounted &&
            requestId === historyRequestRef.current
          ) {
            setHistoryLoading(false);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.detail ||
            err.response?.data?.message ||
            err.message ||
            "Unable to load conversations."
          );
        }
      } finally {
        if (isMounted) {
          setPageLoading(false);
        }
      }
    };

    loadInitialChats();

    return () => {
      isMounted = false;
      historyRequestRef.current++;
    };
  }, [navigate, requestedChatId, setSearchParams]);

  // Select an existing conversation.
  const selectChat = async (id) => {
    if (
      loading ||
      historyLoading ||
      creatingChat ||
      uploadingFile
    ) {
      return;
    }

    const requestId = ++historyRequestRef.current;

    setActiveChat(id);
    setMessages([]);
    setError("");
    setUploadStatus("");
    setDraftMessage(null);
    setHistoryLoading(true);

    setSearchParams({ id: String(id) });

    try {
      const data = await getChatHistory(id);

      if (requestId === historyRequestRef.current) {
        setMessages(data?.messages || []);
      }
    } catch (err) {
      if (requestId === historyRequestRef.current) {
        setError(
          err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message ||
          "Unable to load chat history."
        );
      }
    } finally {
      if (requestId === historyRequestRef.current) {
        setHistoryLoading(false);
      }
    }
  };

  // Create a new conversation.
  const handleNewChat = async () => {
    if (
      creatingChat ||
      loading ||
      historyLoading ||
      uploadingFile
    ) {
      return;
    }

    ++historyRequestRef.current;

    setCreatingChat(true);
    setError("");
    setMessages([]);
    setActiveChat(null);
    setUploadStatus("");
    setDraftMessage(null);
    setHistoryLoading(false);

    try {
      const data = await createChat("New Chat");
      const chat = data?.chat;

      if (!chat?.id) {
        throw new Error("Chat ID was not received from the server.");
      }

      setChats((previous) => [
        chat,
        ...previous.filter(
          (item) => String(item.id) !== String(chat.id)
        ),
      ]);

      setActiveChat(chat.id);
      setMessages([]);
      setSearchParams({ id: String(chat.id) });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Unable to create conversation."
      );
    } finally {
      setCreatingChat(false);
    }
  };

  // Send a message to AI.
  const handleSend = async (message) => {
    const trimmedMessage = message.trim();

    if (
      !trimmedMessage ||
      loading ||
      historyLoading ||
      uploadingFile
    ) {
      return;
    }

    if (!activeChat) {
      setError("Please create a new conversation first.");
      return;
    }

    const currentChat = activeChat;

    const userMessage = {
      role: "user",
      content: trimmedMessage,
      id: Date.now(),
    };

    setMessages((previous) => [...previous, userMessage]);
    setLoading(true);
    setError("");

    try {
      const data = await sendMessage(currentChat, trimmedMessage);

      if (!data?.reply) {
        throw new Error("AI response was empty.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply,
          id: Date.now() + 1,
        },
      ]);
    } catch (err) {
      setMessages((previous) =>
        previous.filter((item) => item.id !== userMessage.id)
      );

      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Unable to get AI response. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Upload a document.
  const handleFileSelect = async (file) => {
    if (!file) return;

    if (!activeChat) {
      setError("Please create a conversation before uploading a file.");
      return;
    }

    if (uploadingFile || loading || historyLoading) {
      return;
    }

    setUploadingFile(true);
    setUploadStatus("");
    setError("");

    try {
      const response = await uploadDocument(activeChat, file);

      setUploadStatus(
        `${response.filename || file.name} uploaded successfully. You can now ask questions about it.`
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Unable to upload document. Please try again."
      );
    } finally {
      setUploadingFile(false);
    }
  };

  // Delete a conversation.
  const handleDeleteChat = async (id) => {
    if (
      loading ||
      historyLoading ||
      creatingChat ||
      uploadingFile
    ) {
      return;
    }

    if (!window.confirm("Delete this conversation?")) {
      return;
    }

    setError("");

    try {
      await deleteChat(id);

      const remainingChats = chats.filter(
        (chat) => String(chat.id) !== String(id)
      );

      setChats(remainingChats);

      if (String(activeChat) === String(id)) {
        ++historyRequestRef.current;

        setMessages([]);
        setActiveChat(null);
        setUploadStatus("");
        setHistoryLoading(false);

        if (remainingChats.length > 0) {
          const nextChat = remainingChats[0];

          setActiveChat(nextChat.id);
          setSearchParams({ id: String(nextChat.id) });

          const requestId = ++historyRequestRef.current;
          setHistoryLoading(true);

          try {
            const history = await getChatHistory(nextChat.id);

            if (requestId === historyRequestRef.current) {
              setMessages(history?.messages || []);
            }
          } catch (err) {
            setError(
              err.response?.data?.detail ||
              err.response?.data?.message ||
              "Unable to load chat history."
            );
          } finally {
            if (requestId === historyRequestRef.current) {
              setHistoryLoading(false);
            }
          }
        } else {
          setSearchParams({}, { replace: true });
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to delete conversation."
      );
    }
  };

  // Rename a conversation.
  const handleRenameChat = async (id) => {
    if (creatingChat || uploadingFile) return;

    const title = window.prompt("Enter new conversation title:");

    if (!title?.trim()) return;

    setError("");

    try {
      await updateChat(id, title.trim());

      setChats((previous) =>
        previous.map((chat) =>
          String(chat.id) === String(id)
            ? { ...chat, title: title.trim() }
            : chat
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to rename conversation."
      );
    }
  };

  // Handle suggested prompts.
  const handleSuggestionClick = (prompt) => {
    if (
      loading ||
      historyLoading ||
      !activeChat ||
      uploadingFile
    ) {
      return;
    }

    setDraftMessage({
      id: Date.now(),
      text: prompt,
    });
  };

  const handleDraftConsumed = () => {
    setDraftMessage(null);
  };

  return (
    <div className="chatbot-page">
      <Navbar />

      <div className="chatbot-layout">
        <Sidebar
          chats={chats}
          activeChat={activeChat}
          onNewChat={handleNewChat}
          onSelectChat={selectChat}
          onDeleteChat={handleDeleteChat}
          onRenameChat={handleRenameChat}
          creatingChat={
            creatingChat ||
            loading ||
            historyLoading ||
            uploadingFile ||
            pageLoading
          }
        />

        <main className="chat-main">
          {error && (
            <div className="chat-error" role="alert">
              {error}
            </div>
          )}

          {pageLoading ? (
            <div className="chat-loading">
              Loading conversations...
            </div>
          ) : historyLoading ? (
            <div className="chat-loading">
              Loading chat history...
            </div>
          ) : (
            <>
              <ChatWindow
                messages={messages}
                loading={loading}
                onSuggestionClick={handleSuggestionClick}
              />

              <ChatInput
                onSend={handleSend}
                onFileSelect={handleFileSelect}
                disabled={
                  loading ||
                  uploadingFile ||
                  !activeChat ||
                  historyLoading
                }
                draftMessage={draftMessage}
                onDraftConsumed={handleDraftConsumed}
              />

              {uploadingFile && (
                <div className="chat-loading">
                  Uploading document...
                </div>
              )}

              {uploadStatus && (
                <div className="chat-upload-success" role="status">
                  {uploadStatus}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default Chatbot;
