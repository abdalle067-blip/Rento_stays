import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";

// Thin wrapper around the Anthropic SDK. Same feature-flag pattern as Twilio:
// if ANTHROPIC_API_KEY isn't set, callers can isClaudeConfigured() === false
// and fall back to the deterministic stubs.

export function isClaudeConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

const VISION_MODEL = process.env.ANTHROPIC_VISION_MODEL || "claude-opus-4-7";
const TEXT_MODEL = process.env.ANTHROPIC_TEXT_MODEL || "claude-opus-4-7";

// Hard cap so a runaway prompt can't drain the budget.
const MAX_TOKENS_VISION = 2000;
const MAX_TOKENS_TEXT = 1500;

type ImageInput =
  | { type: "url"; url: string }
  | { type: "path"; absPath: string };

// Read a photo from either a public path (/uploads/...) under the Next.js
// public/ dir, or an absolute path, and return base64 + media type.
export async function loadImageAsBase64(input: ImageInput): Promise<{ data: string; mediaType: string }> {
  let absPath: string;
  if (input.type === "url" && input.url.startsWith("/")) {
    absPath = path.resolve(process.cwd(), "public", input.url.replace(/^\//, ""));
  } else if (input.type === "path") {
    absPath = input.absPath;
  } else {
    throw new Error("Remote image fetching not supported yet — pass a local path");
  }
  const buf = await fs.readFile(absPath);
  const ext = path.extname(absPath).toLowerCase();
  const mediaType =
    ext === ".png"
      ? "image/png"
      : ext === ".webp"
        ? "image/webp"
        : "image/jpeg";
  return { data: buf.toString("base64"), mediaType };
}

type ContentBlock =
  | { type: "text"; text: string }
  | { type: "image"; source: { type: "base64"; media_type: string; data: string } };

export async function claudeVisionCall(opts: {
  systemPrompt: string;
  userPrompt: string;
  images: Array<{ data: string; mediaType: string }>;
  expectJson?: boolean;
}): Promise<{ text: string; usage: { inputTokens: number; outputTokens: number } }> {
  if (!isClaudeConfigured()) throw new Error("Anthropic key not set");
  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

  const content: ContentBlock[] = [];
  for (const img of opts.images) {
    content.push({
      type: "image",
      source: { type: "base64", media_type: img.mediaType, data: img.data },
    });
  }
  content.push({ type: "text", text: opts.userPrompt });

  const resp = await client.messages.create({
    model: VISION_MODEL,
    max_tokens: MAX_TOKENS_VISION,
    system: opts.systemPrompt,
    messages: [{ role: "user", content }],
  });
  const text = resp.content
    .filter((b): b is { type: "text"; text: string } => b.type === "text")
    .map((b) => b.text)
    .join("\n");
  return {
    text,
    usage: {
      inputTokens: resp.usage.input_tokens,
      outputTokens: resp.usage.output_tokens,
    },
  };
}

export async function claudeTextCall(opts: {
  systemPrompt: string;
  userPrompt: string;
}): Promise<{ text: string; usage: { inputTokens: number; outputTokens: number } }> {
  if (!isClaudeConfigured()) throw new Error("Anthropic key not set");
  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });
  const resp = await client.messages.create({
    model: TEXT_MODEL,
    max_tokens: MAX_TOKENS_TEXT,
    system: opts.systemPrompt,
    messages: [{ role: "user", content: opts.userPrompt }],
  });
  const text = resp.content
    .filter((b): b is { type: "text"; text: string } => b.type === "text")
    .map((b) => b.text)
    .join("\n");
  return {
    text,
    usage: {
      inputTokens: resp.usage.input_tokens,
      outputTokens: resp.usage.output_tokens,
    },
  };
}

// Light helper: parse the first JSON block out of a Claude response. Models
// occasionally wrap output in ```json fences or prose, so be defensive.
export function extractJson<T = unknown>(raw: string): T | null {
  // Try a fenced block first
  const fence = raw.match(/```(?:json)?\s*([\s\S]+?)```/);
  const candidate = fence ? fence[1] : raw;
  // Find the first balanced JSON object or array
  const start = candidate.search(/[\[{]/);
  if (start < 0) return null;
  try {
    return JSON.parse(candidate.slice(start));
  } catch {
    return null;
  }
}
