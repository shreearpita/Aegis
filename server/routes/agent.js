import express from "express";
import { contextSchema } from "../schemas/context_schema.js";
import { buildPrompt } from "../services/context_builder.js";
import { askOllama } from "../services/ollama_client.js";
import { parseAndValidateAction } from "../services/action_validator.js";

const router = express.Router();

router.post("/agent", async (req, res) => {
  const parsedContext = contextSchema.safeParse(req.body);

  if (!parsedContext.success) {
    return res.status(400).json({
      success: false,
      error: "Invalid context object",
      details: parsedContext.error.issues
    });
  }

  const context = parsedContext.data;

  try {
    const { systemPrompt, userText } = buildPrompt(context);
    const rawOutput = await askOllama({
      systemPrompt,
      userText,
      screenshotBase64: context.visual.screenshot
    });

    const validated = parseAndValidateAction(rawOutput);

    if (!validated.success) {
      return res.status(502).json({
        success: false,
        error: "Model returned an invalid action",
        details: validated.error,
        raw: validated.raw
      });
    }

    return res.json({ success: true, ...validated.action });
  } catch (error) {
    console.error("Agent route error:", error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;