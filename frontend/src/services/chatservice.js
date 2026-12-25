
import { flaskAPI } from "./api";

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

// Create a new conversation
export const createChat = async (title = "New Chat") => {
  const response = await flaskAPI.post(
    "/api/chats",
    { title },
    getConfig()
  );

  return response.data;
};

// Get all conversations
export const getChats = async () => {
  const response = await flaskAPI.get(
    "/api/chats",
    getConfig()
  );

  return response.data;
};

// Get a conversation by ID
export const getChatById = async (chatId) => {
  if (!chatId) {
    throw new Error("Chat ID is required.");
  }

  const response = await flaskAPI.get(
    `/api/chats/${chatId}`,
    getConfig()
  );

  return response.data;
};

// Update conversation title
export const updateChat = async (chatId, title) => {
  if (!chatId || !title?.trim()) {
    throw new Error("Chat ID and title are required.");
  }

  const response = await flaskAPI.put(
    `/api/chats/${chatId}`,
    { title: title.trim() },
    getConfig()
  );

  return response.data;
};

// Delete a conversation
export const deleteChat = async (chatId) => {
  if (!chatId) {
    throw new Error("Chat ID is required.");
  }

  const response = await flaskAPI.delete(
    `/api/chats/${chatId}`,
    getConfig()
  );

  return response.data;
};
