// src/lib/seo.ts
import type { Metadata } from "next";

const SITE_URL = "https://jumtc.com";
const SITE_NAME = "JUMTC: BUILD, CREATE, REVOLUTIONIZE";
const SITE_DESCRIPTION =
  "The place to explore projects, events, and innovations in mechatronics at Jadavpur University.";
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
const TWITTER_HANDLE = "@your_twitter_handle";
const AUTHOR_NAME = "Your Name or Org";

export const siteConfig = {
  url: SITE_URL,
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  image: DEFAULT_OG_IMAGE,
  twitter: TWITTER_HANDLE,
  author: AUTHOR_NAME,
};

export const defaultSeo: Metadata = {
  title: {
    default: SITE_NAME,
    template: "%s | " + SITE_NAME,
  },
  description: SITE_DESCRIPTION,
  keywords: ["your", "site", "keywords", "comma", "list"],
  authors: [{ name: AUTHOR_NAME, url: SITE_URL }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: SITE_NAME + " preview",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
    creator: TWITTER_HANDLE,
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: SITE_URL,
  },
};



export async function getSeo(
  overrides?: Partial<Metadata>
): Promise<Metadata> {
  if (!overrides) return defaultSeo;
  // shallow merge: top-level keys replaced by override
  return {
    ...defaultSeo,
    ...overrides,
    // merge some nested common fields for convenience
    openGraph: {
      ...(defaultSeo.openGraph ?? {}),
      ...(overrides.openGraph ?? {}),
    },
    twitter: {
      ...(defaultSeo.twitter ?? {}),
      ...(overrides.twitter ?? {}),
    },
  } as Metadata;
}

export default getSeo;