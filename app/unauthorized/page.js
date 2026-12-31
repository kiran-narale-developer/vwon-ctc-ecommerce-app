import Link from "next/link";

export const metadata = {
  title: "Sign in required | Vwon CTC E-commerce App",
};

export default function UnauthorizedPage() {
  return (
    <main id="main-content" className="page-main">
      <h1>Sign in required</h1>
      <p>Sign in with a provisioned training account to continue.</p>
      <p>
        <Link href="/login">Go to Login</Link>
      </p>
    </main>
  );
}
