import { describe, it, expect } from "vitest";
import { validatePost, MAX_BODY } from "@/lib/validate";

describe("validatePost", () => {
  it("accepts a normal post and trims whitespace", () => {
    const result = validatePost({ author: "  Test User ", body: " Hello " });
    expect(result).toEqual({ ok: true, data: { author: "Test User", body: "Hello" } });
  });

  it("rejects a missing name and message", () => {
    const result = validatePost({ author: "", body: "   " });
    expect(result.ok).toBe(false);
    expect(result.errors.author).toBeDefined();
    expect(result.errors.body).toBeDefined();
  });

  it("rejects a message that is too long", () => {
    const result = validatePost({ author: "Test", body: "x".repeat(MAX_BODY + 1) });
    expect(result.ok).toBe(false);
    expect(result.errors.body).toMatch(/characters or fewer/);
  });
});
