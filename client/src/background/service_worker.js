console.log("Aegis Service Worker Started");

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log("Message received:", message);

    if(message.type === "START_AGENT"){
        handleAgentStart(message.task)
        .then((result)=> sendResponse(result))
        .catch((error)=> {
           console.error(error);

           sendResponse({
            success: false,
            error: error.message
            });
        });

        return true;
    }
});

async function handleAgentStart(task){
  console.log("Starting AEGIS Agent...");
  console.log("Task", task);

  const[tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  console.log("Active Tab:", {
    id: tab.id,
    url: tab.url,
    title: tab.title
  });

  let pageContext = null;

  try{
    const response = await chrome.tabs.sendMessage(tab.id, {
      type: "EXTRACT_PAGE_CONTEXT"
    });

    if(response && response.success){
      pageContext = response.data;
      console.log("Page Context extracted:", pageContext);
    }
  } catch(err){
    console.warn("Could not reach content script on this tab:", err.message);
  }

  await chrome.storage.session.set({
    agentState: {
        taskId: crypto.randomUUID(),
        goal: task,
        tabId: tab.id,
        url: tab.url,
        title: tab.title,
        step:0,
        status: "running",
        history: [],
        pageContext
    }
  });

  return{
    success: true,
    tabId: tab.id,
    elementFound: pageContext ? pageContext.elements.length : 0,
    message: "AEGIS Agent started"
  };

}