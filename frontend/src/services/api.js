
import axios from "axios";

const flaskAPI = axios.create({
  baseURL:
    import.meta.env.VITE_FLASK_API_URL || "http://localhost:5000",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

const fastAPI = axios.create({
  baseURL:
    import.meta.env.VITE_FASTAPI_URL || "http://localhost:8000",
  timeout: 60000,
});

// Handle API errors consistently.
const handleAPIError = (error) => {
  if (error.response) {
    console.error(
      "API Error:",
      error.response.status,
      error.response.data
    );
  } else if (error.request) {
    console.error("API server is not responding:", error.message);
  } else {
    console.error("Request Error:", error.message);
  }

  return Promise.reject(error);
};

flaskAPI.interceptors.response.use(
  (response) => response,
  handleAPIError
);

fastAPI.interceptors.response.use(
  (response) => response,
  handleAPIError
);

export { flaskAPI, fastAPI };
