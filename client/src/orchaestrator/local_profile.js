// Placeholder for a real local profile screen (future work).
// This data never leaves the browser — it's resolved here, locally,
// and the value itself is never sent to the server or the model.
const LOCAL_PROFILE = {
  fullname: "Aegis Demo",
  email: "aegis.demo@example.com"
};

export function resolveLocalValue(element) {
  const key = (element.label || element.name || element.id || "").toLowerCase();

  if (key.includes("password")) {
    return null; // deliberately never auto-filled
  }
  if (key.includes("email")) {
    return LOCAL_PROFILE.email;
  }
  if (key.includes("name")) {
    return LOCAL_PROFILE.fullname;
  }
  return null;
}