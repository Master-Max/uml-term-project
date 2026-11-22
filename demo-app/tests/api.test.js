import { describe, it, expect, beforeEach } from "vitest";
import { prisma } from "@/lib/prisma";
import { GET, POST } from "@/app/api/posts/route";
import { GET as health } from "@/app/api/health/route";

function postRequest(payload) {
  return new Request("http://localhost/api/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

beforeEach(async () => {
  await prisma.post.deleteMany();
});

describe("posts API", () => {
  it("creates a post and lists it", async () => {
    const created = await POST(postRequest({ author: "Test User", body: "Hello" }));
    expect(created.status).toBe(201);

    const list = await (await GET()).json();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ author: "Test User", body: "Hello" });
  });

  it("returns 400 and saves nothing for an invalid post", async () => {
    const res = await POST(postRequest({ author: "", body: "" }));
    expect(res.status).toBe(400);
    expect(await prisma.post.count()).toBe(0);
  });

  it("lists newest posts first", async () => {
    await prisma.post.create({ data: { author: "A", body: "older", createdAt: new Date("2026-01-01") } });
    await prisma.post.create({ data: { author: "B", body: "newer", createdAt: new Date("2026-02-01") } });
    const list = await (await GET()).json();
    expect(list.map((p) => p.body)).toEqual(["newer", "older"]);
  });
});

describe("health check", () => {
  it("reports ok when the database is reachable", async () => {
    const res = await health();
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ status: "ok", database: "ok" });
  });
});
