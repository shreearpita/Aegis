import { actionSchema } from "../schemas/action_schema.js";

export function parseAndValidateAction(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    return { success: false, error: "Model output was not valid JSON", raw: rawText };
  }

  const result = actionSchema.safeParse(parsed);
  if (!result.success) {
    return { success: false, error: result.error.message, raw: parsed };
  }

  return { success: true, action: result.data };
}