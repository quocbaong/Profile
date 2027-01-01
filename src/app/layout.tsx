import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const siteUrl = "https://quocbao.click";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Nguyễn Quốc Bảo — Portfolio",
  description: "Personal portfolio website of Nguyễn Quốc Bảo",
  icons: {
    icon: "/assets/imgs/favicon.png?v=3",
    shortcut: "/assets/imgs/favicon.png?v=3",
    apple: "/assets/imgs/favicon.png?v=3",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: siteUrl,
    siteName: "Nguyễn Quốc Bảo Portfolio",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Logo",
      },
    ],
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&family=Heebo:wght@300;400;500;600;700;800;900&family=Muli:wght@300;400;600;700;800&family=Open+Sans:wght@300;400;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css"
        />
        <meta property="og:image" content="https://quocbao.click/og-image.png" />
        <meta property="og:image:secure_url" content="https://quocbao.click/og-image.png" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <style>{`.qb-intro{position:fixed;inset:0;width:100vw;height:100vh;height:100svh;height:100dvh;z-index:2147483640;display:block;overflow:hidden;background:radial-gradient(ellipse 80% 60% at 28% 35%,rgba(88,120,192,.55),transparent 70%),radial-gradient(ellipse 75% 55% at 74% 62%,rgba(132,114,178,.5),transparent 70%),linear-gradient(150deg,#334066 0%,#4b5d8f 52%,#3a3761 100%)}html:not(.in-pre-go):not(.in-go):not(.in-leave) .qb-intro>*{visibility:hidden}body:has(.qb-intro){overflow:hidden!important}html.no-intro .qb-intro{display:none!important}html.no-intro body:has(.qb-intro){overflow:auto!important}`}</style>
        <noscript>
          <style>{`.qb-intro,.qb-ink{display:none!important}html,body{overflow:auto!important}`}</style>
        </noscript>
      </head>
      <body suppressHydrationWarning>
        <Script id="intro-preboot" strategy="beforeInteractive">
          {`(function(){try{var p=location.pathname,s=location.search,h=location.hash;var skip=/[?&]skip=1(&|$)/.test(s)||/^#(about|service|portfolio|contact)$/.test(h);var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;if((p==='/'||p==='')&&!skip&&!rm){document.documentElement.classList.remove('no-intro');document.documentElement.classList.add('has-intro','in-pre-go');}else{document.documentElement.classList.add('no-intro');}}catch(e){}})();`}
        </Script>
        {children}
      </body>
    </html>
  );
}
