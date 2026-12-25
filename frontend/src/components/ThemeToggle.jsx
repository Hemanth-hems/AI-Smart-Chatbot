
import { useState, useEffect } from "react";

function ThemeToggle() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) =>
      current === "light" ? "dark" : "light"
    );
  };

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "10px 14px",
        marginRight: "8px",
        background: "#eee9ff",
        color: "#6242e8",
        border: "1px solid #d5caff",
        borderRadius: "10px",
        fontWeight: "700",
        fontSize: "13px",
        whiteSpace: "nowrap",
        visibility: "visible",
        opacity: 1,
        position: "relative",
        zIndex: 999,
      }}
    >
      {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
    </button>
  );
}

export default ThemeToggle;
