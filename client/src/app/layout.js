import "@fontsource-variable/jost"; // Jost font, stored in the project (no download at build time)
import "./globals.css";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Marketplace",
  description: "Discover local businesses, products, services and events near you.",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <Footer />
      </body>
    </html>
  );
}