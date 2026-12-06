"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PostForm() {
  const router = useRouter();
  const [author, setAuthor] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author, body }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErrors(data.errors ?? { form: "Something went wrong." });
      return;
    }
    setBody("");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} id='postform'>
      <label htmlFor="author">Name</label>
      <input id="author" value={author} onChange={(e) => setAuthor(e.target.value)} />
      {errors.author && <p className="error">{errors.author}</p>}

      <label htmlFor="body">Message</label>
      <textarea id="body" rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
      {errors.body && <p className="error">{errors.body}</p>}
      {errors.form && <p className="error">{errors.form}</p>}

      <button type="submit" disabled={saving}>{saving ? "Posting..." : "Post"}</button>
    </form>
  );
}
