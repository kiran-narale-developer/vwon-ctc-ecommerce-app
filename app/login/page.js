import { Suspense } from "react";
import Image from "next/image";
import { redirect } from "next/navigation";
import LoginForm from "@/components/auth/LoginForm";
import { getSessionProfile } from "@/lib/auth/session";

export const metadata = {
  title: "Login | Vwon CTC E-commerce App",
};

async function LoginContent() {
  const profile = await getSessionProfile();
  if (profile) {
    redirect("/products");
  }

  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <main id="main-content" className="login-page">
      <div className="login-stage">
        <div className="login-visual" aria-hidden="true">
          <Image
            src="/images/login-parts.svg"
            alt=""
            width={640}
            height={560}
            unoptimized
            className="login-parts"
          />
        </div>
        <section className="login-card" aria-labelledby="login-heading">
          <h1 id="login-heading">Vwon CTC E-commerce App</h1>
          <p className="login-practice" data-testid="practice-label">
            Practice website for Vwon CTC Students
          </p>
          <Suspense fallback={<p>Loading sign-in form...</p>}>
            <LoginContent />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
