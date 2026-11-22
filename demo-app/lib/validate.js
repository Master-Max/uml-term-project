export const MAX_AUTHOR = 50;
export const MAX_BODY = 500;

// Returns { ok: true, data } or { ok: false, errors }.
export function validatePost(input) {
  const errors = {};
  const author = typeof input?.author === "string" ? input.author.trim() : "";
  const body = typeof input?.body === "string" ? input.body.trim() : "";

  if (!author) errors.author = "Name is required.";
  else if (author.length > MAX_AUTHOR) errors.author = `Name must be ${MAX_AUTHOR} characters or fewer.`;

  if (!body) errors.body = "Message is required.";
  else if (body.length > MAX_BODY) errors.body = `Message must be ${MAX_BODY} characters or fewer.`;

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { author, body } };
}
