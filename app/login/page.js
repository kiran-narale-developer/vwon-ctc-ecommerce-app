import { institute } from "@/lib/config/institute";

export const metadata = {
  title: "Login | Vwon CTC E-commerce App",
};

export default function LoginPage() {
  return (
    <main id="main-content" className="login-page">
      <section className="login-card" aria-labelledby="login-heading">
        <p className="login-kicker">{institute.shortName}</p>
        <h1 id="login-heading">Vwon CTC E-commerce App</h1>
        <p className="login-practice" data-testid="practice-label">
          Practice website for Vwon CTC Students
        </p>
        <p>
          This is the login page shell. Username and password sign-in will be
          enabled in the authentication story.
        </p>
      </section>
    </main>
  );
}
