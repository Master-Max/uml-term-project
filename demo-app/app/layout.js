import "./globals.css";

export const metadata = {
  title: "Form Post Demo",
  description: "Small demo app for the CI/CD term project",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
