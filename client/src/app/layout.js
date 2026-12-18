import { Jost } from "next/font/google";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"], // optional: choose the weights you need
});

export const metadata = {
  title: "Mariakani Market Hub",
  description: "A platform for local market transactions",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${jost.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
