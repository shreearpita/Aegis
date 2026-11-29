chrome.storage.session.get("lastSanitizedScreenshot").then((result) => {
  const status = document.getElementById("status");
  const img = document.getElementById("shot");

  if (result.lastSanitizedScreenshot) {
    img.src = result.lastSanitizedScreenshot;
    status.textContent = "Latest run";
  } else {
    status.textContent = "No screenshot stored yet. Run the agent first.";
  }
});