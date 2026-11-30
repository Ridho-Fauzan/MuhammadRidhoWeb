/**
 * ============================================================
 *  SEO & METADATA — judul tab, deskripsi Google, preview link,
 *  sitemap, dan data terstruktur.
 *  Sebagian besar diambil otomatis dari data/profile.ts.
 * ============================================================
 */
import type { Metadata } from "next";
import { pages, type PageKey } from "@/data/pages";
import { experiences, profile, projects, skills, socials } from "@/data/profile";
import { tr, type Lang } from "@/i18n/types";

/** URL utama website (tanpa "/" di akhir). Ganti kalau pindah domain. */
export const siteUrl = "https://www.bangepep.my.id";

/** Bahasa teks metadata (judul, deskripsi, preview link). */
export const seoLang: Lang = "en";
const ogLocale = { en: "en_US", id: "id_ID" } as const;

/**
 * Positioning SEO: Software Developer dengan fokus frontend dan game development.
 * Deskripsi tetap merujuk pada teknologi/proyek yang benar-benar tercantum di portfolio.
 */
const role = "Software Developer";
const focus = "frontend development and game development";
const location = tr(profile.location, seoLang);

export const siteName = `${profile.name} | ${role}`;
export const siteDescription =
  `${profile.name} is a Computer Science student at BINUS University and ${role.toLowerCase()} focused on ${focus}. Explore web development, UI/UX, and Unity-based interactive projects from ${location}.`;

export const keywords = [
  profile.name,
  profile.shortName,
  profile.handle,
  role,
  "Software Development",
  "Frontend Developer",
  "Frontend Development",
  "Game Development",
  "Web Development",
  "Unity",
  "Interactive Multimedia",
  "UI/UX Design",
  "React",
  "Next.js",
  "Vue 3",
  "TypeScript",
  ...profile.roles.map((r) => tr(r, seoLang)),
  ...profile.heroBadges,
  "Portfolio",
  location,
];

/** ["a", "b", "c"] -> "a, b, and c" */
const listText = (items: string[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;

/** Gambar preview dari src/app/opengraph-image.tsx */
const ogImage = { url: "/opengraph-image", width: 1200, height: 630, alt: siteName, type: "image/png" };

/**
 * Pengaturan Open Graph yang sama di semua halaman. Next.js tidak menggabungkan `openGraph`
 * antar halaman, jadi gambar preview harus ikut disebut di tiap halaman.
 */
const sharedOpenGraph = {
  type: "website",
  siteName,
  locale: ogLocale[seoLang],
  alternateLocale: ogLocale[seoLang === "en" ? "id" : "en"],
  images: [ogImage],
} satisfies Metadata["openGraph"];

/** Judul SEO tiap halaman — dibuat deskriptif, bukan hanya label navigasi. */
const pageTitles: Record<Exclude<PageKey, "home">, string> = {
  about: `About ${profile.shortName} | Software Developer`,
  skills: `Technical Skills | ${profile.shortName}`,
  projects: `Software & Interactive Projects | ${profile.shortName}`,
  experience: `Education & Experience | ${profile.shortName}`,
  contact: `Contact ${profile.shortName} | Software Developer`,
};

/** Deskripsi tiap halaman di hasil Google & preview link. */
const pageDescriptions: Record<Exclude<PageKey, "home">, string> = {
  about: `About ${profile.name}: a Computer Science student at BINUS University focused on software development, frontend engineering, and interactive projects.`,
  skills: `Explore ${profile.name}'s skills in frontend development, React, Next.js, Vue, TypeScript, UI/UX design, and interactive development tools.`,
  // Project tags are taken from the portfolio data, so descriptions stay aligned with published work.
  projects: `Web and interactive development projects by ${profile.name}: ${listText(
    projects
      .filter((p) => !p.comingSoon)
      .map((p) => `${tr(p.title, seoLang).split(" — ")[0]}${p.tags[0] ? ` (${p.tags[0]})` : ""}`),
  )}. Includes frontend projects and a Unity-based augmented reality project.`,
  experience: `Education and experience of ${profile.name}, a Computer Science student focused on software development, frontend development, and interactive multimedia.`,
  contact: `Contact ${profile.name} for software development collaboration, frontend projects, internships, or freelance opportunities.`,
};

/** Metadata untuk halaman selain beranda. Dipakai di src/app/<halaman>/page.tsx. */
export function pageMetadata(key: Exclude<PageKey, "home">): Metadata {
  const path = pages.find((p) => p.key === key)!.href;
  const title = pageTitles[key];
  const description = pageDescriptions[key];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...sharedOpenGraph, url: path, title, description },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}

/** Metadata dasar (dipakai di src/app/layout.tsx). */
export const rootMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteName, template: `%s | ${profile.name}` },
  description: siteDescription,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  publisher: profile.name,
  keywords,
  category: "portfolio",
  alternates: { canonical: "/" },
  openGraph: { ...sharedOpenGraph, url: "/", title: siteName, description: siteDescription },
  twitter: { card: "summary_large_image", title: siteName, description: siteDescription, images: [ogImage] },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
};

/** Data terstruktur (JSON-LD) supaya Google mengenali pemilik website. */
const currentEducation = experiences
  .filter((e) => tr(e.period, seoLang).toLowerCase().includes("now"))
  .map((e) => ({ "@type": "EducationalOrganization", name: tr(e.company, seoLang) }));
const previousEducation = experiences
  .filter((e) => !tr(e.period, seoLang).toLowerCase().includes("now"))
  .map((e) => ({ "@type": "EducationalOrganization", name: tr(e.company, seoLang) }));

export const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: profile.name,
      alternateName: [profile.shortName, profile.handle],
      url: siteUrl,
      image: `${siteUrl}${profile.avatarUrl}`,
      jobTitle: role,
      description: siteDescription,
      email: `mailto:${profile.email}`,
      address: { "@type": "PostalAddress", addressLocality: "Jakarta", addressCountry: "ID" },
      ...(currentEducation.length ? { affiliation: currentEducation } : {}),
      ...(previousEducation.length ? { alumniOf: previousEducation } : {}),
      knowsAbout: [
        "Software Development",
        "Frontend Development",
        "Game Development",
        "Interactive Multimedia",
        ...new Set([
          ...skills.flatMap((s) => s.items.map((i) => tr(i, seoLang))),
          ...projects.flatMap((p) => p.tags),
        ]),
      ],
      sameAs: socials.filter((s) => ["github", "linkedin", "instagram"].includes(s.key)).map((s) => s.url),
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: siteName,
      description: siteDescription,
      inLanguage: ["en", "id"],
      author: { "@id": `${siteUrl}/#person` },
    },
  ],
};
