
import { fastAPI } from "./api";

const getConfig = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Authentication token not found. Please login again.");
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Send message to AI.
export const sendMessage = async (chatId, message) => {
  if (!chatId || !message?.trim()) {
    throw new Error("Chat ID and message are required.");
  }

  const response = await fastAPI.post(
    "/api/ai/chat",
    {
      chat_id: chatId,
      message: message.trim(),
    },
    getConfig()
  );

  return response.data;
};

// Get chat history.
export const getChatHistory = async (chatId) => {
  if (!chatId) {
    throw new Error("Chat ID is required.");
  }

  const response = await fastAPI.get(
    `/api/ai/history/${chatId}`,
    getConfig()
  );

  return response.data;
};

// Upload document to AI.
export const uploadDocument = async (chatId, file) => {
  if (!chatId || !file) {
    throw new Error("Chat ID and file are required.");
  }

  const formData = new FormData();

  formData.append("chat_id", chatId);
  formData.append("file", file);

  const response = await fastAPI.post(
    "/api/ai/upload",
    formData,
    getConfig()
  );

  return response.data;
};
