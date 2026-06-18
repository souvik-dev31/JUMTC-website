// src/app/head.tsx
export default function Head() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Your Site Name",
    url: "https://jumtc.com",
    logo: "https://jumtc.com/logo.png",
    sameAs: [
      "https://www.facebook.com/jumtc",
      "https://twitter.com/jumtc",
      "https://www.linkedin.com/company/jumtc",
    ],
  };

  return (
    <>
      <meta name="theme-color" content="#ffffff" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}