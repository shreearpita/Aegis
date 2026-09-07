const taskInput = document.getElementById("taskInput");
const runButton = document.getElementById("runButton");
const status = document.getElementById("status");

runButton.addEventListener("click", async () => {

  const task = taskInput.value.trim();

  if (!task) {
    status.textContent = "Please enter a task.";
    return;
  }

  status.textContent = "Starting AEGIS...";

  try {

    const response = await chrome.runtime.sendMessage({
      type: "START_AGENT",
      task: task
    });

    if (response.success) {
      status.textContent = "Agent started successfully.";
    } else {
      status.textContent = `Error: ${response.error}`;
    }

  } catch (error) {

    console.error(error);

    status.textContent = "Failed to start agent.";
  }

});