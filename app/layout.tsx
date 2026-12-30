import "./globals.css";
import "./index.css";
const title = "Signs of the Times — The SF Billboard Archive";
const description =
  "Travel through Silicon Valley’s history one billboard at a time. Explore the archive, map the commute, or guess the year.";
const images = [
  "https://signs-of-the-times-sf.thrivingcockatoo64.chatgpt.site/cover.webp",
];
export const metadata = {
  title,
  description,
  icons: { icon: "/favicon.svg" },
  openGraph: { title, description, images },
  twitter: { card: "summary_large_image", title, description, images },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/inter.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href="/leaflet/leaflet.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
