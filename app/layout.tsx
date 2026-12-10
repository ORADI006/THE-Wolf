import "./globals.css";
export const metadata = { title: "THE WOLF — Wear Your Instinct", description: "Fashion, identité et style. Découvrez THE WOLF." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}