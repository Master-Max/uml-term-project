import { prisma } from "@/lib/prisma";
import PostForm from "./PostForm";
import Footer from "./Footer";

export const dynamic = "force-dynamic";

export default async function Home() {
  const posts = await prisma.post.findMany({ orderBy: { createdAt: "desc" }, take: 50 });

  return (
    <main>
      <h1>Form Post Demo</h1>
      <p className="meta">Version {process.env.APP_VERSION ?? "dev"}</p>
      <PostForm />
      {posts.length === 0 && <p className="meta">No posts yet.</p>}
      {posts.map((post) => (
        <div className="post" key={post.id}>
          <p>{post.body}</p>
          <p className="meta">{post.author} · {new Date(post.createdAt).toLocaleString("en-US")}</p>
        </div>
      ))}
      <Footer/>
    </main>
  );
}
