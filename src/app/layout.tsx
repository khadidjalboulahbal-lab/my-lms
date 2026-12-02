import type { Metadata } from "next";
import { Noto_Sans, Noto_Sans_Arabic } from "next/font/google";
import { getMessages } from "@/i18n/server";
import "./globals.css";

const latin = Noto_Sans({ variable: "--font-latin", subsets: ["latin"] });
const arabic = Noto_Sans_Arabic({ variable: "--font-arabic", subsets: ["arabic"] });

// Every page depends on the visitor (language now, login soon), so render per request.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { title: t.siteName, description: t.tagline };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { lang, dir } = await getMessages();
  return (
    <html
      lang={lang}
      dir={dir}
      className={`${latin.variable} ${arabic.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
