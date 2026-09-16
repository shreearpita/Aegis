import { z } from "zod";

const elementSchema = z.object({
  id: z.string(),
  type: z.string(),
  label: z.string().optional(),
  placeholder: z.string().optional(),
  name: z.string().optional(),
  options: z.array(z.string()).optional(),
  bbox: z.object({
    x: z.number(),
    y: z.number(),
    width: z.number(),
    height: z.number()
  }).optional(),
  isSensitive: z.boolean().optional()
});

export const contextSchema = z.object({
  task: z.object({ goal: z.string().min(1) }),
  page: z.object({ url: z.string(), title: z.string() }),
  dom: z.object({ elements: z.array(elementSchema) }),
  visual: z.object({ screenshot: z.string().nullable() }),
  history: z.array(z.any()),
  state: z.object({ step: z.number() })
});