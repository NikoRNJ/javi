import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Club Gimnasia Andina",
  description: "MVP de inscripcion y pagos Flow para un club de gimnasia."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
