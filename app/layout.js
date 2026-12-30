import "./globals.css";

export const metadata = {
  title: "Vwon CTC E-commerce App",
  description: "Practice website for Vwon CTC Students",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
