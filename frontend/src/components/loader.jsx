
function Loader() {
  return (
    <div
      className="loading-message"
      role="status"
      aria-live="polite"
      aria-label="AI is generating a response"
    >
      <span></span>
      <span></span>
      <span></span>
      <small>AI is thinking...</small>
    </div>
  );
}

export default Loader;
