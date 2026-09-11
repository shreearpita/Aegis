const DEFAULT_STATE = {
  taskId: null,
  goal: null,
  tabId: null,
  url: null,
  title: null,
  step: 0,
  status: "idle",
  history: []
};

export async function getState() {
  const result = await chrome.storage.session.get("agentState");
  return result.agentState || { ...DEFAULT_STATE };
}

export async function setState(state) {
  await chrome.storage.session.set({ agentState: state });
  return state;
}

export async function initState({ goal, tab }) {
  const state = {
    taskId: crypto.randomUUID(),
    goal,
    tabId: tab.id,
    url: tab.url,
    title: tab.title,
    step: 0,
    status: "running",
    history: []
  };
  await setState(state);
  return state;
}

export async function appendHistory(entry) {
  const state = await getState();
  state.history.push(entry);
  state.step += 1;
  await setState(state);
  return state;
}