if (location.protocol !== "file:" && "serviceWorker" in navigator) {
  const script = document.currentScript;
  navigator.serviceWorker.register(new URL("sw.js", script.src)).catch(error => {
    console.warn("Portfolio offline setup:", error.message);
  });
}