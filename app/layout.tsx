import "./globals.css";
import PwaInstall from "../components/pwa-install";

export const metadata = {
  title: "THE WOLF Admin — Control Room",
  description: "Application mobile sécurisée pour administrer THE WOLF.",
  applicationName: "THE WOLF Admin",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "THE WOLF Admin",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/the-wolf-192.svg", type: "image/svg+xml", sizes: "192x192" },
      { url: "/icons/the-wolf-512.svg", type: "image/svg+xml", sizes: "512x512" },
    ],
    apple: [{ url: "/icons/the-wolf-192.svg", type: "image/svg+xml" }],
  },
};

export const viewport = {
  themeColor: "#080808",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        {children}
        <PwaInstall />
      </body>
    </html>
  );
}
