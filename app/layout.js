import "./globals.css";

export const metadata = {
  title: "World Christian Association | WCA",
  description:
    "World Christian Association (WCA) unites believers across continents through service, prayer, and shared mission.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
