import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "heytick · a tiny habit buddy that lives on your day",
  description: "a tiny habit buddy that lives on your day",
};

export default function HomePage() {
  return (
    <>
      <style>{`html,body{margin:0;background:#faf9f6;overflow:hidden}`}</style>
      <iframe
        src="/heytick.html"
        title="heytick · a tiny habit buddy that lives on your day"
        style={{
          position: "fixed",
          inset: 0,
          width: "100%",
          height: "100%",
          border: "none",
          display: "block",
          background: "#faf9f6",
        }}
      />
    </>
  );
}
