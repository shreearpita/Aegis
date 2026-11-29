import axios from "axios";

const OLLAMA_URL = "http://localhost:11434/api/chat";
const MODEL_NAME = "qwen2.5vl:3b";

export async function askOllama({ systemPrompt, userText, screenshotBase64 }) {
  const imageData = screenshotBase64
    ? screenshotBase64.replace(/^data:image\/\w+;base64,/, "")
    : null;

  const messages = [
    { role: "system", content: systemPrompt },
    {
      role: "user",
      content: userText,
      images: imageData ? [imageData] : []
    }
  ];

  const response = await axios.post(
    OLLAMA_URL,
    { model: MODEL_NAME, messages, stream: false, format: "json", keep_alive:"30m", options: { temperature: 0, num_predict: 200 } },
    { timeout: 180000 }
  );

  return response.data.message.content;
}