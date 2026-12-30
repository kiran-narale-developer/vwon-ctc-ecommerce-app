import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="page-main">
      <h1>Page not found</h1>
      <p>The page you requested is not available.</p>
      <p>
        <Link href="/">Return to Home</Link>
      </p>
    </main>
  );
}
