import type { Metadata } from "next";
import "./styles.scss";

export const metadata: Metadata = {
  title: "Zano Asset Studio",
  description: "Plan and simulate Zano Confidential Assets.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
