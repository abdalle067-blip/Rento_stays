import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { shouldUseSupabase } from "./db-mode";
import { getSupabaseServiceClient } from "./supabase/server";

// ============================================================================
// Public types + interface — stays stable whether the body is file or Supabase.
// ============================================================================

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

const ALLOWED_ID_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"]);
const MAX_ID_SIZE_BYTES = 8 * 1024 * 1024;

// ============================================================================
// Public dispatch — picks file or Supabase based on RENTO_USE_SUPABASE flag.
// ============================================================================

export async function saveBrokerSubmission(
  input: Omit<BrokerSubmission, "id" | "receivedAt" | "status">,
): Promise<BrokerSubmission> {
  return shouldUseSupabase()
    ? saveBrokerSubmissionSupabase(input)
    : saveBrokerSubmissionFile(input);
}

export async function saveIdUpload(file: File): Promise<{ storagePath: string; fileName: string }> {
  if (!ALLOWED_ID_TYPES.has(file.type)) throw new Error("Unsupported file type");
  if (file.size > MAX_ID_SIZE_BYTES) throw new Error("File too large");
  return shouldUseSupabase() ? saveIdUploadSupabase(file) : saveIdUploadFile(file);
}

export async function listSubmissions(): Promise<BrokerSubmission[]> {
  return shouldUseSupabase() ? listSubmissionsSupabase() : listSubmissionsFile();
}

export async function findBrokerById(id: string): Promise<BrokerSubmission | null> {
  return shouldUseSupabase() ? findBrokerByIdSupabase(id) : findBrokerByIdFile(id);
}

export async function findBrokerByPhone(phone: string): Promise<BrokerSubmission | null> {
  return shouldUseSupabase()
    ? findBrokerByPhoneSupabase(phone)
    : findBrokerByPhoneFile(phone);
}

export async function brokerExistsByPhone(phone: string): Promise<boolean> {
  return (await findBrokerByPhone(phone)) !== null;
}

// ============================================================================
// File-storage implementation (used in dev until Supabase is fully wired).
// ============================================================================

const LOCAL_DIR = path.resolve(process.cwd(), ".local");
const SUBMISSIONS_FILE = path.join(LOCAL_DIR, "broker-submissions.json");
const UPLOADS_DIR = path.join(LOCAL_DIR, "uploads");

async function ensureDirs() {
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

async function readSubmissionsFile(): Promise<BrokerSubmission[]> {
  try {
    const raw = await fs.readFile(SUBMISSIONS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeSubmissionsFile(items: BrokerSubmission[]) {
  await ensureDirs();
  await fs.writeFile(SUBMISSIONS_FILE, JSON.stringify(items, null, 2), "utf-8");
}

async function saveBrokerSubmissionFile(
  input: Omit<BrokerSubmission, "id" | "receivedAt" | "status">,
): Promise<BrokerSubmission> {
  await ensureDirs();
  const submission: BrokerSubmission = {
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    status: "pending_review",
    ...input,
  };
  const existing = await readSubmissionsFile();
  existing.push(submission);
  await writeSubmissionsFile(existing);
  return submission;
}

async function saveIdUploadFile(file: File): Promise<{ storagePath: string; fileName: string }> {
  await ensureDirs();
  const ext = guessExt(file.type, file.name);
  const safeId = crypto.randomUUID();
  const stored = `${safeId}${ext}`;
  const absPath = path.join(UPLOADS_DIR, stored);
  const buf = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(absPath, buf);
  return { storagePath: absPath, fileName: file.name };
}

async function listSubmissionsFile(): Promise<BrokerSubmission[]> {
  const items = await readSubmissionsFile();
  return items.sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1));
}

async function findBrokerByIdFile(id: string): Promise<BrokerSubmission | null> {
  const all = await readSubmissionsFile();
  return all.find((b) => b.id === id) ?? null;
}

async function findBrokerByPhoneFile(phone: string): Promise<BrokerSubmission | null> {
  const normalised = phone.replace(/\D+/g, "");
  const all = await readSubmissionsFile();
  return all.find((b) => b.phone.replace(/\D+/g, "") === normalised) ?? null;
}

function guessExt(mime: string, name: string): string {
  if (mime === "application/pdf") return ".pdf";
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  if (mime === "image/jpeg" || mime === "image/jpg") return ".jpg";
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot) : "";
}

// ============================================================================
// Supabase implementation — Phase 1 production path.
// ============================================================================

const BUCKET_BROKER_IDS = "broker-ids";

// Synthetic email used to create the auth.users row for brokers who only have
// a phone number. Magic-link won't deliver here — it's a placeholder until the
// broker authenticates with their real email or phone OTP is enabled.
function syntheticEmailFromPhone(phone: string): string {
  const digits = phone.replace(/\D+/g, "");
  return `phone-${digits}@rento.local`;
}

function rowToBrokerSubmission(row: ProfileRow): BrokerSubmission {
  return {
    id: row.id,
    receivedAt: row.created_at ?? new Date().toISOString(),
    preferredLang: (row.preferred_lang as "en" | "fr") ?? "en",
    fullName: row.full_name ?? "",
    phone: row.phone ?? "",
    area: row.broker_area ?? "",
    propertiesCount: row.properties_count ?? "",
    idFilePath: row.id_storage_path ?? undefined,
    idFileName: row.id_file_name ?? undefined,
    idMimeType: row.id_mime_type ?? undefined,
    agreementAcceptedAt: row.agreement_accepted_at ?? row.created_at ?? new Date().toISOString(),
    status: (row.broker_status as BrokerSubmission["status"]) ?? "pending_review",
  };
}

type ProfileRow = {
  id: string;
  created_at?: string;
  preferred_lang?: string;
  full_name?: string;
  phone?: string;
  broker_area?: string;
  properties_count?: string;
  id_storage_path?: string;
  id_file_name?: string;
  id_mime_type?: string;
  agreement_accepted_at?: string;
  broker_status?: string;
};

async function saveBrokerSubmissionSupabase(
  input: Omit<BrokerSubmission, "id" | "receivedAt" | "status">,
): Promise<BrokerSubmission> {
  const supabase = getSupabaseServiceClient();
  const email = syntheticEmailFromPhone(input.phone);

  // Create the auth user (idempotent — if they re-register, return existing).
  let userId: string | null = null;
  const createRes = await supabase.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: { full_name: input.fullName, phone: input.phone },
  });
  if (createRes.data?.user?.id) {
    userId = createRes.data.user.id;
  } else if (createRes.error?.message?.toLowerCase().includes("already")) {
    // User exists — look up by email
    const list = await supabase.auth.admin.listUsers();
    const existing = list.data?.users.find((u) => u.email === email);
    if (existing) userId = existing.id;
  }
  if (!userId) {
    throw new Error(`Failed to create auth user: ${createRes.error?.message ?? "unknown"}`);
  }

  // Upsert the profile row.
  const profileRow = {
    id: userId,
    role: "broker" as const,
    full_name: input.fullName,
    phone: input.phone,
    whatsapp: input.phone,
    preferred_lang: input.preferredLang,
    broker_area: input.area,
    properties_count: input.propertiesCount,
    id_storage_path: input.idFilePath ?? null,
    id_file_name: input.idFileName ?? null,
    id_mime_type: input.idMimeType ?? null,
    agreement_accepted_at: new Date().toISOString(),
    broker_status: "pending_review" as const,
  };

  const { data, error } = await supabase
    .from("profiles")
    .upsert(profileRow, { onConflict: "id" })
    .select("*")
    .single();
  if (error || !data) {
    throw new Error(`Profile upsert failed: ${error?.message ?? "no row returned"}`);
  }
  return rowToBrokerSubmission(data as ProfileRow);
}

async function saveIdUploadSupabase(file: File): Promise<{ storagePath: string; fileName: string }> {
  const supabase = getSupabaseServiceClient();
  const ext = guessExt(file.type, file.name);
  const objectPath = `${crypto.randomUUID()}${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());
  const { error } = await supabase.storage
    .from(BUCKET_BROKER_IDS)
    .upload(objectPath, buf, { contentType: file.type, upsert: false });
  if (error) {
    throw new Error(`ID upload failed: ${error.message}`);
  }
  // Storage path stored on the profile row — admins fetch a signed URL on demand.
  return { storagePath: objectPath, fileName: file.name };
}

async function listSubmissionsSupabase(): Promise<BrokerSubmission[]> {
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "broker")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => rowToBrokerSubmission(row as ProfileRow));
}

async function findBrokerByIdSupabase(id: string): Promise<BrokerSubmission | null> {
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .eq("role", "broker")
    .maybeSingle();
  if (error || !data) return null;
  return rowToBrokerSubmission(data as ProfileRow);
}

async function findBrokerByPhoneSupabase(phone: string): Promise<BrokerSubmission | null> {
  const normalised = phone.replace(/\D+/g, "");
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "broker");
  if (error || !data) return null;
  const match = data.find(
    (r) => (r as ProfileRow).phone?.replace(/\D+/g, "") === normalised,
  );
  return match ? rowToBrokerSubmission(match as ProfileRow) : null;
}
