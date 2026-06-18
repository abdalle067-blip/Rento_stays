import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { shouldUseSupabase } from "./db-mode";
import { getSupabaseServiceClient } from "./supabase/server";

// ============================================================================
// Public types — same shape under file and Supabase paths.
// ============================================================================

export type PropertyType = "apartment" | "villa" | "studio" | "room";
export type BedroomsKey = "studio" | "1" | "2" | "3" | "4+";
export type SubmissionStatus =
  | "queued"
  | "processing"
  | "pending_admin"
  | "needs_changes"
  | "live"
  | "rented"
  | "rejected";

export type PriceFairness = "below" | "fair" | "above" | "unknown";

export type AiPhotoFlag =
  | "blurry"
  | "dark"
  | "overexposed"
  | "duplicate"
  | "face_blurred"
  | "personal_info_blurred";

export type AiPhoto = {
  publicPath: string;
  roomCategory:
    | "exterior"
    | "living_room"
    | "kitchen"
    | "bedroom"
    | "bathroom"
    | "balcony"
    | "entrance"
    | "other";
  order: number;
  flags: AiPhotoFlag[];
  label: { en: string; fr: string };
};

export type AiOutput = {
  processedAt: string;
  photos: AiPhoto[];
  removedDuplicates: number;
  description: { en: string; fr: string };
  seoMeta: { title: string; description: string };
  priceCheck: {
    fairness: PriceFairness;
    averageInArea: number;
    recommendedMin: number;
    recommendedMax: number;
  };
  locationCheck: {
    confirmed: boolean;
    inDjiboutiCity: boolean;
    nearLandmarks: Array<{ name: string; km: number }>;
    lat: number;
    lng: number;
  };
  draftScore: number;
  scoreBreakdown: {
    photos: number;
    condition: number;
    location: number;
    price: number;
    completeness: number;
  };
  flags: string[];
};

export type PropertySubmission = {
  id: string;
  slug: string;
  brokerId: string;
  receivedAt: string;
  status: SubmissionStatus;
  area: string;
  propertyType: PropertyType;
  bedroomsKey: BedroomsKey;
  bedrooms: number;
  bathrooms: number;
  priceMonthly: number;
  notes: string;
  rawPhotoCount: number;
  ai: AiOutput | null;
  adminNotes?: string;
  rejectionReason?: string;
  reviewedAt?: string;
};

export type SavedPhoto = { publicPath: string; size: number; mime: string };

export type CreateSubmissionInput = Omit<
  PropertySubmission,
  "id" | "slug" | "receivedAt" | "status" | "ai" | "reviewedAt"
>;

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
const BUCKET_PROPERTY_PHOTOS = "property-photos";

function makeSlug(input: CreateSubmissionInput, id: string): string {
  const bedroomsPart = input.bedroomsKey === "studio" ? "studio" : `${input.bedrooms}br`;
  return `${input.area}-${input.propertyType}-${bedroomsPart}-${id.slice(0, 6)}`;
}

// ============================================================================
// Public dispatch — file vs Supabase based on RENTO_USE_SUPABASE flag.
// ============================================================================

export async function savePropertyPhotos(
  submissionId: string,
  files: File[],
): Promise<SavedPhoto[]> {
  return shouldUseSupabase()
    ? savePropertyPhotosSupabase(submissionId, files)
    : savePropertyPhotosFile(submissionId, files);
}

export async function createSubmission(input: CreateSubmissionInput): Promise<PropertySubmission> {
  return shouldUseSupabase() ? createSubmissionSupabase(input) : createSubmissionFile(input);
}

export async function updateSubmission(
  id: string,
  patch: Partial<PropertySubmission>,
): Promise<PropertySubmission | null> {
  return shouldUseSupabase()
    ? updateSubmissionSupabase(id, patch)
    : updateSubmissionFile(id, patch);
}

export async function getSubmission(id: string): Promise<PropertySubmission | null> {
  return shouldUseSupabase() ? getSubmissionSupabase(id) : getSubmissionFile(id);
}

export async function listSubmissionsByBroker(brokerId: string): Promise<PropertySubmission[]> {
  return shouldUseSupabase()
    ? listSubmissionsByBrokerSupabase(brokerId)
    : listSubmissionsByBrokerFile(brokerId);
}

export async function listAllSubmissions(): Promise<PropertySubmission[]> {
  return shouldUseSupabase() ? listAllSubmissionsSupabase() : listAllSubmissionsFile();
}

export async function listPendingSubmissions(): Promise<PropertySubmission[]> {
  const all = await listAllSubmissions();
  return all.filter(
    (s) => s.status === "pending_admin" || s.status === "processing" || s.status === "queued",
  );
}

export async function listLiveSubmissions(): Promise<PropertySubmission[]> {
  const all = await listAllSubmissions();
  return all.filter((s) => s.status === "live");
}

export async function countByStatus(): Promise<Record<SubmissionStatus, number>> {
  const all = await listAllSubmissions();
  const out: Record<SubmissionStatus, number> = {
    queued: 0,
    processing: 0,
    pending_admin: 0,
    needs_changes: 0,
    live: 0,
    rented: 0,
    rejected: 0,
  };
  for (const s of all) out[s.status] = (out[s.status] ?? 0) + 1;
  return out;
}

// ============================================================================
// File-storage implementation.
// ============================================================================

const LOCAL_DIR = path.resolve(process.cwd(), ".local");
const SUBMISSIONS_FILE = path.join(LOCAL_DIR, "property-submissions.json");
const PUBLIC_PHOTOS_DIR = path.resolve(process.cwd(), "public", "uploads", "properties");

async function ensureDirs() {
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.mkdir(PUBLIC_PHOTOS_DIR, { recursive: true });
}

async function readAllFile(): Promise<PropertySubmission[]> {
  try {
    const raw = await fs.readFile(SUBMISSIONS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAllFile(items: PropertySubmission[]) {
  await ensureDirs();
  await fs.writeFile(SUBMISSIONS_FILE, JSON.stringify(items, null, 2), "utf-8");
}

async function savePropertyPhotosFile(submissionId: string, files: File[]): Promise<SavedPhoto[]> {
  await ensureDirs();
  const dir = path.join(PUBLIC_PHOTOS_DIR, submissionId);
  await fs.mkdir(dir, { recursive: true });
  const out: SavedPhoto[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (!file || file.size === 0) continue;
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) continue;
    if (file.size > MAX_IMAGE_SIZE_BYTES) continue;
    const ext = file.type === "image/png" ? ".png" : file.type === "image/webp" ? ".webp" : ".jpg";
    const filename = `${String(i + 1).padStart(2, "0")}${ext}`;
    const absPath = path.join(dir, filename);
    const buf = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(absPath, buf);
    out.push({
      publicPath: `/uploads/properties/${submissionId}/${filename}`,
      size: file.size,
      mime: file.type,
    });
  }
  return out;
}

async function createSubmissionFile(input: CreateSubmissionInput): Promise<PropertySubmission> {
  await ensureDirs();
  const id = crypto.randomUUID();
  const slug = makeSlug(input, id);
  const submission: PropertySubmission = {
    id,
    slug,
    receivedAt: new Date().toISOString(),
    status: "queued",
    ai: null,
    ...input,
  };
  const all = await readAllFile();
  all.push(submission);
  await writeAllFile(all);
  return submission;
}

async function updateSubmissionFile(
  id: string,
  patch: Partial<PropertySubmission>,
): Promise<PropertySubmission | null> {
  const all = await readAllFile();
  const idx = all.findIndex((s) => s.id === id);
  if (idx < 0) return null;
  all[idx] = { ...all[idx], ...patch };
  await writeAllFile(all);
  return all[idx];
}

async function getSubmissionFile(id: string): Promise<PropertySubmission | null> {
  const all = await readAllFile();
  return all.find((s) => s.id === id) ?? null;
}

async function listSubmissionsByBrokerFile(brokerId: string): Promise<PropertySubmission[]> {
  const all = await readAllFile();
  return all
    .filter((s) => s.brokerId === brokerId)
    .sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1));
}

async function listAllSubmissionsFile(): Promise<PropertySubmission[]> {
  const all = await readAllFile();
  return all.sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1));
}

// ============================================================================
// Supabase implementation — Phase 1 production path.
// ============================================================================

type PropertiesRow = {
  id: string;
  slug: string;
  submitted_by: string | null;
  owner_id: string | null;
  created_at: string;
  status: string;
  area: string;
  property_type: string | null;
  bedrooms_key: string | null;
  bedrooms: number;
  bathrooms: number;
  price_monthly: number;
  notes: string | null;
  raw_photo_count: number | null;
  ai_output: AiOutput | null;
  admin_notes: string | null;
  rejection_reason: string | null;
  reviewed_at: string | null;
};

function rowToSubmission(row: PropertiesRow): PropertySubmission {
  return {
    id: row.id,
    slug: row.slug,
    brokerId: row.submitted_by ?? row.owner_id ?? "",
    receivedAt: row.created_at,
    status: (row.status as SubmissionStatus) ?? "queued",
    area: row.area,
    propertyType: (row.property_type as PropertyType) ?? "apartment",
    bedroomsKey: (row.bedrooms_key as BedroomsKey) ?? "1",
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    priceMonthly: row.price_monthly,
    notes: row.notes ?? "",
    rawPhotoCount: row.raw_photo_count ?? 0,
    ai: row.ai_output,
    adminNotes: row.admin_notes ?? undefined,
    rejectionReason: row.rejection_reason ?? undefined,
    reviewedAt: row.reviewed_at ?? undefined,
  };
}

function patchToColumns(patch: Partial<PropertySubmission>) {
  const cols: Record<string, unknown> = {};
  if (patch.status !== undefined) cols.status = patch.status;
  if (patch.ai !== undefined) cols.ai_output = patch.ai;
  if (patch.ai !== undefined && patch.ai !== null) cols.processed_at = patch.ai.processedAt;
  if (patch.adminNotes !== undefined) cols.admin_notes = patch.adminNotes;
  if (patch.rejectionReason !== undefined) cols.rejection_reason = patch.rejectionReason;
  if (patch.reviewedAt !== undefined) cols.reviewed_at = patch.reviewedAt;
  if (patch.priceMonthly !== undefined) cols.price_monthly = patch.priceMonthly;
  if (patch.notes !== undefined) cols.notes = patch.notes;
  return cols;
}

function publicUrlFor(objectPath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  return `${base}/storage/v1/object/public/${BUCKET_PROPERTY_PHOTOS}/${objectPath}`;
}

async function savePropertyPhotosSupabase(
  submissionId: string,
  files: File[],
): Promise<SavedPhoto[]> {
  const supabase = getSupabaseServiceClient();
  const out: SavedPhoto[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (!file || file.size === 0) continue;
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) continue;
    if (file.size > MAX_IMAGE_SIZE_BYTES) continue;
    const ext = file.type === "image/png" ? ".png" : file.type === "image/webp" ? ".webp" : ".jpg";
    const filename = `${String(i + 1).padStart(2, "0")}${ext}`;
    const objectPath = `${submissionId}/${filename}`;
    const buf = Buffer.from(await file.arrayBuffer());
    const { error } = await supabase.storage
      .from(BUCKET_PROPERTY_PHOTOS)
      .upload(objectPath, buf, { contentType: file.type, upsert: true });
    if (error) {
      console.error(`[storage] failed to upload ${objectPath}:`, error.message);
      continue;
    }
    out.push({
      publicPath: publicUrlFor(objectPath),
      size: file.size,
      mime: file.type,
    });
  }
  return out;
}

async function createSubmissionSupabase(input: CreateSubmissionInput): Promise<PropertySubmission> {
  const supabase = getSupabaseServiceClient();
  const id = crypto.randomUUID();
  const slug = makeSlug(input, id);
  const insertRow = {
    id,
    slug,
    service: "homes" as const,
    submitted_by: input.brokerId,
    status: "queued",
    area: input.area,
    property_type: input.propertyType,
    bedrooms_key: input.bedroomsKey,
    bedrooms: input.bedrooms,
    bathrooms: input.bathrooms,
    price_monthly: input.priceMonthly,
    notes: input.notes,
    raw_photo_count: input.rawPhotoCount,
  };
  const { data, error } = await supabase
    .from("properties")
    .insert(insertRow)
    .select("*")
    .single();
  if (error || !data) {
    throw new Error(`Insert failed: ${error?.message ?? "no row returned"}`);
  }
  return rowToSubmission(data as PropertiesRow);
}

async function updateSubmissionSupabase(
  id: string,
  patch: Partial<PropertySubmission>,
): Promise<PropertySubmission | null> {
  const supabase = getSupabaseServiceClient();
  const cols = patchToColumns(patch);
  if (Object.keys(cols).length === 0) {
    return getSubmissionSupabase(id);
  }
  const { data, error } = await supabase
    .from("properties")
    .update(cols)
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) return null;
  return rowToSubmission(data as PropertiesRow);
}

async function getSubmissionSupabase(id: string): Promise<PropertySubmission | null> {
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return rowToSubmission(data as PropertiesRow);
}

async function listSubmissionsByBrokerSupabase(brokerId: string): Promise<PropertySubmission[]> {
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("submitted_by", brokerId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => rowToSubmission(row as PropertiesRow));
}

async function listAllSubmissionsSupabase(): Promise<PropertySubmission[]> {
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => rowToSubmission(row as PropertiesRow));
}
