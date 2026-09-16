const testContext = {
  task: { goal: "Fill in the email field" },
  page: { url: "http://127.0.0.1:5500/tests/form.html", title: "Aegis Test Form" },
  dom: {
    elements: [
      { id: "fullname", type: "text", label: "Full Name", isSensitive: false },
      { id: "email", type: "email", label: "Email", isSensitive: true },
      { id: "password", type: "password", label: "Password", isSensitive: true },
      { id: "element_0", type: "button", label: "Register", isSensitive: false }
    ]
  },
  visual: { screenshot: null },
  history: [],
  state: { step: 0 }
};

async function runTest() {
  console.log("Sending test context to server...");

  const response = await fetch("http://localhost:3000/api/agent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(testContext)
  });

  const data = await response.json();
  console.log("Status code:", response.status);
  console.log("Response:", JSON.stringify(data, null, 2));
}

runTest();