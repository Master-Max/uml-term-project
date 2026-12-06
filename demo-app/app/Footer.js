"use client";

// import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PostForm() {
  const router = useRouter();
//   const [author, setAuthor] = useState("");
//   const [body, setBody] = useState("");
//   const [errors, setErrors] = useState({});
//   const [saving, setSaving] = useState(false);

//   async function handleSubmit(event) {
//     event.preventDefault();
//     setSaving(true);
//     setErrors({});
//     const res = await fetch("/api/posts", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ author, body }),
//     });
//     setSaving(false);
//     if (!res.ok) {
//       const data = await res.json().catch(() => ({}));
//       setErrors(data.errors ?? { form: "Something went wrong." });
//       return;
//     }
//     setBody("");
//     router.refresh();
//   }

  return (
    <div>
        <h2>My Main Site: <a href="https://www.stellarsoup.com">https://www.stellarsoup.com</a></h2>
    </div>
  );
}
