import type { Metadata } from "next";
import HomePage from "@/components/site/HomePage";

const title = "نوف للتجميل — عيادة التجميل وطب الجلد";
const description =
  "مفهوم عيادة تجميل وطب جلد يقودها أطباء، من تصميم استوديو نوف: ليزر، وحقن تجميلية، وعناية طبية بالبشرة، ومجسّم ثلاثي الأبعاد لخطة العلاج.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: {
    canonical: "/ar",
    languages: { en: "/", ar: "/ar" },
  },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "ar",
    siteName: "نوف للتجميل",
    images: [
      {
        url: "/og-image-ar.jpg",
        width: 1200,
        height: 630,
        alt: "نوف للتجميل — عيادة التجميل وطب الجلد",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image-ar.jpg"],
  },
};

export default function ArabicHomePage() {
  return <HomePage locale="ar" />;
}
