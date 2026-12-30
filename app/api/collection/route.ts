import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "../../../db";
import { submissions } from "../../../db/schema";
import { and, eq, gte, count, desc } from "drizzle-orm";
import { z } from "zod";
export const dynamic = "force-dynamic";
const reply = (v: unknown, status = 200) =>
  Response.json(v, {
    status,
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie" },
  });
async function identity() {
  const user = await getChatGPTUser();
  const email = (env as unknown as { CURATOR_EMAIL?: string }).CURATOR_EMAIL;
  return {
    user,
    owner: !!(
      email &&
      user &&
      email.toLowerCase() === user.email.toLowerCase()
    ),
  };
}
export async function GET() {
  const { user, owner } = await identity();
  const rows = await getDb()
    .select({ board: submissions.board, status: submissions.status })
    .from(submissions)
    .where(owner ? undefined : eq(submissions.status, "live"))
    .orderBy(desc(submissions.created));
  return reply({
    signed: !!user,
    owner,
    rows: rows.map((r) => ({ ...JSON.parse(r.board), status: r.status })),
  });
}
const link = z
  .string()
  .trim()
  .max(1600)
  .url()
  .refine((s) => {
    try {
      let u = new URL(s);
      return (
        u.protocol === "https:" &&
        !u.username &&
        !u.password &&
        u.hostname.includes(".")
      );
    } catch {
      return false;
    }
  });
const boardSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    copy: z.string().trim().min(1).max(600),
    location: z.string().trim().min(2).max(180),
    year: z.coerce.number().int().min(1900).max(new Date().getFullYear()),
    observed: z.union([z.literal(""), z.string().date()]).optional(),
    credit: z.string().trim().max(120),
    photo: z.union([z.literal(""), link]),
    sources: link,
    era: z.string().trim().min(1).max(60),
    geo: z
      .tuple([z.number().min(36).max(39.5), z.number().min(-124).max(-120)])
      .optional(),
  })
  .refine((b) => !b.photo || !!b.credit)
  .refine(
    (b) =>
      !b.observed ||
      (b.observed.startsWith(b.year + "-") &&
        b.observed <= new Date().toISOString().slice(0, 10)),
  );
export async function POST(req: Request) {
  const { user, owner } = await identity();
  if (!user) return reply({ error: "Sign in to contribute." }, 401);
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site" ||
    Number(req.headers.get("content-length")) > 12000
  )
    return reply({ error: "Invalid request." }, 400);
  const body = z
    .object({
      id: z.string().optional(),
      status: z.string().default("pending"),
      board: z.unknown(),
    })
    .safeParse(await req.json().catch(() => null));
  const input = body.success ? body.data : null;
  if (!input) return reply({ error: "Invalid submission." }, 400);
  const db = getDb();
  if (input.id) {
    if (
      !owner ||
      typeof input.id !== "string" ||
      !["live", "declined", "pending"].includes(input.status)
    )
      return reply({ error: "Access denied." }, 403);
    const edited = input.board ? boardSchema.safeParse(input.board) : null;
    if (edited && !edited.success)
      return reply(
        { error: "Check the year, location, photo credit and HTTPS links." },
        400,
      );
    const changes = edited
      ? {
          board: JSON.stringify({
            ...edited.data,
            id: input.id,
            note: "Community contribution",
          }),
        }
      : {};
    await db
      .update(submissions)
      .set({ status: input.status, ...changes })
      .where(eq(submissions.id, input.id));
    return reply({ ok: true });
  }
  const parsed = boardSchema.safeParse(input.board);
  if (!parsed.success)
    return reply(
      { error: "Check the year, location, photo credit and HTTPS links." },
      400,
    );
  const [usage] = await db
    .select({ n: count() })
    .from(submissions)
    .where(
      and(
        eq(submissions.author, user.userId),
        gte(submissions.created, Date.now() - 86400000),
      ),
    );
  if (!owner && usage.n >= 10)
    return reply(
      {
        error: "You can send 10 submissions a day. Please try again tomorrow.",
      },
      429,
    );
  const id = crypto.randomUUID();
  await db.insert(submissions).values({
    id,
    author: user.userId,
    created: Date.now(),
    status: owner ? "live" : "pending",
    board: JSON.stringify({
      ...parsed.data,
      id,
      note: "Community contribution",
    }),
  });
  return reply({ ok: true });
}
