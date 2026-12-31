import Link from "next/link";

export const metadata = {
  title: "Forbidden | Vwon CTC E-commerce App",
};

export default function ForbiddenPage() {
  return (
    <main id="main-content" className="page-main">
      <h1>Forbidden</h1>
      <p>You do not have permission to open this page.</p>
      <p>
        <Link href="/products">Return to Products</Link>
      </p>
    </main>
  );
}
