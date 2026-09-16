import { z } from "zod";

export const actionSchema = z.object({
  status: z.enum(["continue", "done", "fail"]),
  action: z.object({
    type: z.enum(["CLICK", "TYPE", "SELECT", "SCROLL", "WAIT", "DONE", "FAIL"]),
    target: z.object({ elementId: z.string() }).optional(),
    valueSource: z.string().optional()
  }).optional(),
  confidence: z.number().min(0).max(1)
});