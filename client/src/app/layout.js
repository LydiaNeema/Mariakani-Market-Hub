import { Jost } from "next/font/google";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"], // optional: choose the weights you need
});

export const metadata = {
  title: "Marketplace",
  description: "Discover local businesses, products, services and events near you.",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${jost.variable} ${jost.className} antialiased`}>
        {children}
      </body>
    </html>
  );
}
