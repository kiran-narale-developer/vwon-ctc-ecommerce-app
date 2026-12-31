import { institute } from "@/lib/config/institute";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p className="footer-name">{institute.name}</p>
        <p>{institute.location}</p>
        <ul className="footer-contact">
          <li>
            Phone:{" "}
            <a href={institute.phoneHref} data-testid="footer-phone">
              {institute.phone}
            </a>
          </li>
          <li>
            Email:{" "}
            <a href={institute.emailHref} data-testid="footer-email">
              {institute.email}
            </a>
          </li>
          <li>
            Website:{" "}
            <a
              href={institute.websiteHref}
              data-testid="footer-website"
              rel="noopener noreferrer"
              target="_blank"
            >
              {institute.website}
            </a>
          </li>
        </ul>
        <p className="footer-note">{institute.practiceLabel}</p>
      </div>
    </footer>
  );
}
