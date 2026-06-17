import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

// Local file-based persistence — placeholder until Supabase is wired in (Phase 3).
const LOCAL_DIR = path.resolve(process.cwd(), ".local");
const SUBMISSIONS_FILE = path.join(LOCAL_DIR, "broker-submissions.json");
const UPLOADS_DIR = path.join(LOCAL_DIR, "uploads");

export type BrokerSubmission = {
  id: string;
  receivedAt: string;
  preferredLang: "en" | "fr";
  fullName: string;
  phone: string;
  area: string;
  propertiesCount: string;
  idFilePath?: string;
  idFileName?: string;
  idMimeType?: string;
  agreementAcceptedAt: string;
  status: "pending_review" | "approved" | "rejected";
};

async function ensureDirs() {
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

async function readSubmissions(): Promise<BrokerSubmission[]> {
  try {
    const raw = await fs.readFile(SUBMISSIONS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeSubmissions(items: BrokerSubmission[]) {
  await ensureDirs();
  await fs.writeFile(SUBMISSIONS_FILE, JSON.stringify(items, null, 2), "utf-8");
}

export async function saveBrokerSubmission(
  input: Omit<BrokerSubmission, "id" | "receivedAt" | "status">,
): Promise<BrokerSubmission> {
  await ensureDirs();
  const submission: BrokerSubmission = {
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    status: "pending_review",
    ...input,
  };
  const existing = await readSubmissions();
  existing.push(submission);
  await writeSubmissions(existing);
  return submission;
}

const ALLOWED_ID_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"]);
const MAX_ID_SIZE_BYTES = 8 * 1024 * 1024;

export async function saveIdUpload(file: File): Promise<{ storagePath: string; fileName: string }> {
  if (!ALLOWED_ID_TYPES.has(file.type)) {
    throw new Error("Unsupported file type");
  }
  if (file.size > MAX_ID_SIZE_BYTES) {
    throw new Error("File too large");
  }
  await ensureDirs();
  const ext = guessExt(file.type, file.name);
  const safeId = crypto.randomUUID();
  const stored = `${safeId}${ext}`;
  const absPath = path.join(UPLOADS_DIR, stored);
  const buf = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(absPath, buf);
  return { storagePath: absPath, fileName: file.name };
}

function guessExt(mime: string, name: string): string {
  if (mime === "application/pdf") return ".pdf";
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  if (mime === "image/jpeg" || mime === "image/jpg") return ".jpg";
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot) : "";
}

// For future admin dashboard — list submissions sorted newest first.
export async function listSubmissions(): Promise<BrokerSubmission[]> {
  const items = await readSubmissions();
  return items.sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1));
}
