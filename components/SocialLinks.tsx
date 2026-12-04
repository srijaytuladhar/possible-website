"use client";

import { useEffect, useState } from "react";

// Defaults, used until links are saved under Settings > Social Media Links in the admin portal
const NETWORKS = [
  {
    key: "facebook",
    label: "Facebook",
    url: "https://www.facebook.com/possiblehealth",
    icon: (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path d="M14.65 12h-2.15v6.5h-2.7v-6.5h-1.5v-2.3h1.5v-1.5c0-2 1.22-3.1 3-3.1.86 0 1.59.06 1.8.09v2.1h-1.24c-1 0-1.16.48-1.16 1.14v1.37h2.4l-.3 2.3z" fill="white" />
    </svg>
    ),
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/company/possible/",
    icon: (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path d="M7.5 19H4.5V9.5H7.5V19ZM6 8.2c-.96 0-1.75-.78-1.75-1.75S5.04 4.7 6 4.7s1.75.78 1.75 1.75S6.96 8.2 6 8.2ZM19.5 19h-3v-5.6c0-3.37-4-3.11-4 0V19h-3V9.5h3V11.2c1.4-2.58 7-2.77 7 2.47V19Z" fill="white" />
    </svg>
    ),
  },
  {
    key: "twitter",
    label: "X",
    url: "https://x.com/possiblehealth",
    icon: (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="6" fill="black" />
      <path d="M17.02 5.5h2.15l-4.7 5.37 5.53 7.31h-4.33l-3.39-4.43-3.88 4.43H6.25l5.02-5.74L6 5.5h4.44l3.07 4.06L17.02 5.5zm-.75 11.39h1.19L10.02 6.72H8.74l7.53 10.17z" fill="white" />
    </svg>
    ),
  },
  {
    key: "youtube",
    label: "YouTube",
    url: "https://www.youtube.com/@PossibleHealthOrg",
    icon: (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="white" />
      <path d="M17.5 9.2c-.15-.55-.58-.98-1.13-1.13C15.37 8 12 8 12 8s-3.37 0-4.37.07c-.55.15-.98.58-1.13 1.13C6.43 10.2 6.43 12 6.43 12s0 1.8.07 2.8c.15.55.58.98 1.13 1.13.99.07 4.37.07 4.37.07s3.38 0 4.37-.07c.55-.15.98-.58 1.13-1.13.07-1 .07-2.8.07-2.8s0-1.8-.07-2.8ZM10.86 14.15V9.85L14.64 12l-3.78 2.15Z" fill="#FF0000" />
    </svg>
    ),
  },
  {
    key: "wikipedia",
    label: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Possible_Health",
    icon: (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#2B2B2B" />
      <path d="M12.05 7.84c.16.53.31 1.05.47 1.57.41 1.37.82 2.74 1.23 4.11.23.77.46 1.54.69 2.31l.08.27.08-.27c.43-1.42.86-2.84 1.28-4.26.25-.83.5-1.66.75-2.49.07-.23.14-.46.21-.69h.82l-2.47 8.16H14.1l-1.39-4.66-1.38 4.66h-1.12L7.75 7.84h.83c.2.66.4 1.32.6 1.98.39 1.3.78 2.61 1.17 3.91.24.8.48 1.6.72 2.4l.09.28.08-.28c.25-.84.5-1.68.75-2.52.28-.93.56-1.86.84-2.79l.22-.72h.82z" fill="white" />
    </svg>
    ),
  },
];

type CustomLink = { label: string; url: string };
type SavedLinks = Record<string, unknown> & { custom?: CustomLink[] };

const isWebUrl = (url: unknown): url is string => typeof url === "string" && /^https?:\/\//i.test(url.trim());

export default function SocialLinks() {
  const [saved, setSaved] = useState<SavedLinks | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        const links = data.settings?.social_links;
        // Rows saved before YouTube existed hold placeholder URLs, so keep the defaults
        if (mounted && data.success && links && "youtube" in links) setSaved(links);
      })
      .catch((err) => console.warn("Could not load social links:", err));
    return () => {
      mounted = false;
    };
  }, []);

  const links = [
    ...NETWORKS.map((n) => ({ label: n.label, icon: n.icon, url: saved ? saved[n.key] : n.url })),
    ...(saved?.custom ?? []).map((c) => ({
      label: c.label,
      url: c.url,
      icon: (
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[13px] font-bold uppercase text-[#3A023B]">
          {c.label.charAt(0)}
        </span>
      ),
    })),
  ];

  return (
    <div className="flex flex-wrap items-center gap-3 mt-2">
      {links.map(
        (link, i) =>
          isWebUrl(link.url) && (
            <a
              key={i}
              href={link.url.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:opacity-80 transition-opacity"
              aria-label={link.label}
              title={link.label}
            >
              {link.icon}
            </a>
          )
      )}
    </div>
  );
}
