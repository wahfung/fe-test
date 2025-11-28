import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Panel Manager",
  description: "Draggable panel layout with DND Kit",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
