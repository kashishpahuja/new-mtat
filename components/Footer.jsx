
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaFax,
} from "react-icons/fa";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8002/api";

const socialIcons = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  linkedin: FaLinkedinIn,
  youtube: FaYoutube,
};

const socialHover = {
  facebook: "hover:text-[#1877F2]",
  instagram: "hover:text-pink-600",
  linkedin: "hover:text-[#0077B5]",
  youtube: "hover:text-red-600",
};

const defaultFooter = {
  logo: "/Images/logo.webp",
  description:
    "One Stop Solution Providers. Advanced CNC machinery, automated tooling solutions, and precision manufacturing for global industries.",
  address: "",
  quickLinksTitle: "Quick Links",
  quickLinks: [
    { label: "Home", href: "/" },
    { label: "Our Presence", href: "/our-presence" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  contactTitle: "Contact Us",
  emailAddresses: [
    { label: "Email", email: "info@mtaindia.in", enabled: true },
  ],
  phoneNumbers: [
    { label: "Office", number: "0160-4624748", enabled: true },
    { label: "Office", number: "0160-4635748", enabled: true },
  ],
  fax: "0160-4634748",
  faxLabel: "Fax",
  socialTitle: "Follow Us",
  socialLinks: [],
  legalTitle: "Legal Information",
  copyrightText:
    "MTAT Technologies Private Limited. All Rights Reserved.",
  showCopyright: true,
  showCredit: true,
  creditLabel: "Designed & Developed by",
  creditName: "Digital Paaji",
  creditUrl: "https://digitalpaaji.com",
};

export default function Footer() {
  const [footer, setFooter] = useState(null);
  const [legalPages, setLegalPages] = useState([]);

  useEffect(() => {
    let active = true;

    const loadFooter = async () => {
      try {
        const [footerResponse, legalResponse] = await Promise.all([
          fetch(`${API_URL}/footer`, { cache: "no-store" }),
          fetch(`${API_URL}/legal-pages`, { cache: "no-store" }),
        ]);

        let footerData = {};
        let legalData = { pages: [] };

        if (footerResponse.ok) {
          const responseData = await footerResponse.json();
          footerData = responseData?.footer || {};
        }

        if (legalResponse.ok) {
          legalData = await legalResponse.json();
        }

        if (active) {
          setFooter(footerData);
          setLegalPages(
            Array.isArray(legalData?.pages) ? legalData.pages : []
          );
        }
      } catch (error) {
        console.error("Footer loading error:", error);
      }
    };

    loadFooter();

    return () => {
      active = false;
    };
  }, []);

  // Merge API settings with fallback values
  const footerData = {
    ...defaultFooter,
    ...(footer || {}),
  };

  const emails = (Array.isArray(footerData.emailAddresses)
    ? footerData.emailAddresses
    : []
  ).filter((item) => item?.enabled !== false && item?.email);

  const phones = (Array.isArray(footerData.phoneNumbers)
    ? footerData.phoneNumbers
    : []
  ).filter((item) => {
    if (typeof item === "string") return item.trim();
    return item?.enabled !== false && item?.number;
  });

  const quickLinks = (Array.isArray(footerData.quickLinks)
    ? footerData.quickLinks
    : []
  ).filter(
    (item) => item?.enabled !== false && item?.label && item?.href
  );

  const socials = (Array.isArray(footerData.socialLinks)
    ? footerData.socialLinks
    : []
  ).filter((item) => item?.enabled && item?.url);

  return (
    <footer className="border-t border-slate-300 bg-slate-100 px-4 py-10 sm:px-6 md:px-12 lg:px-24 xl:px-40">
      <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-[1.2fr_1fr_1fr] md:gap-12">

        {/* BRAND INFORMATION */}
        <div className="flex flex-col items-start gap-4">
          <Link href="/">
            <img
              src={footerData.logo || "/Images/logo.webp"}
              alt="MTAT Technologies Logo"
              className="h-12 w-auto object-contain"
            />
          </Link>

          {footerData.description && (
            <p className="max-w-md whitespace-pre-line text-sm leading-7 text-slate-600">
              {footerData.description}
            </p>
          )}

          {footerData.address && (
            <div className="flex items-start gap-3 text-sm leading-6 text-slate-600">
              <FaMapMarkerAlt className="mt-1 shrink-0 text-[#467B23]" />
              <p className="whitespace-pre-line">
                {footerData.address}
              </p>
            </div>
          )}
        </div>

        {/* QUICK LINKS AND LEGAL */}
        <div className="grid grid-cols-1 gap-x-6 gap-y-8 text-sm text-slate-700">

          {quickLinks.length > 0 && (
            <nav className="flex flex-col items-start gap-4">
              {footerData.quickLinksTitle && (
                <h3 className="font-semibold text-[#01193B]">
                  {footerData.quickLinksTitle}
                </h3>
              )}

              {quickLinks.map((link, index) => (
                <Link
                  key={link._id || index}
                  href={link.href}
                  className="transition-colors hover:text-[#467B23]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          )}

          {/* {legalPages.length > 0 && (
            <nav className="flex flex-col items-start gap-4">
              {footerData.legalTitle && (
                <h3 className="font-semibold text-[#01193B]">
                  {footerData.legalTitle}
                </h3>
              )}

              {legalPages.map((page) => (
                <Link
                  key={page._id || page.slug}
                  href={`/${page.slug}`}
                  className="transition-colors hover:text-[#467B23]"
                >
                  {page.title}
                </Link>
              ))}
            </nav>
          )} */}
        </div>

        {/* CONTACT AND SOCIAL */}
        <div className="flex flex-col items-start gap-5 text-sm text-slate-700">

          {(emails.length > 0 ||
            phones.length > 0 ||
            footerData.fax) && (
            <div className="flex flex-col gap-5">

              {footerData.contactTitle && (
                <h3 className="font-semibold text-[#01193B]">
                  {footerData.contactTitle}
                </h3>
              )}

         {/* EMAILS */}
{emails.length > 0 && (
  <div className="flex items-start gap-3">
    <FaEnvelope className="mt-1 shrink-0 text-[#004DA3]" />

    <div className="flex flex-col gap-2">
      {emails[0].label && (
        <span className="text-xs font-semibold text-slate-500">
          {emails[0].label}
        </span>
      )}

      {emails.map((item, index) => (
        <a
          key={item._id || index}
          href={`mailto:${item.email}`}
          className="break-all transition-colors hover:text-[#004DA3]"
        >
          {item.email}
        </a>
      ))}
    </div>
  </div>
)}

 {/* PHONE NUMBERS */}
{phones.length > 0 && (
  <div className="flex items-start gap-3">
    <FaPhoneAlt className="mt-1 shrink-0 text-[#004DA3]" />

    <div className="flex flex-col gap-2">
      {typeof phones[0] !== "string" && phones[0].label && (
        <span className="text-xs font-semibold text-slate-500">
          {phones[0].label}
        </span>
      )}

      {phones.map((item, index) => {
        const number =
          typeof item === "string" ? item : item.number;

        return (
          <a
            key={item._id || index}
            href={`tel:${number.replace(/[^\d+]/g, "")}`}
            className="transition-colors hover:text-[#004DA3]"
          >
            {number}
          </a>
        );
      })}
    </div>
  </div>
)}

              {/* FAX */}
              {footerData.fax && (
                <div className="flex items-start gap-3">
                  <FaFax className="mt-1 shrink-0 text-[#004DA3]" />

                  <div>
                    {footerData.faxLabel && (
                      <span className="mr-2 text-xs font-semibold text-slate-500">
                        {footerData.faxLabel}:
                      </span>
                    )}

                    <span>{footerData.fax}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SOCIAL MEDIA */}
          {socials.length > 0 && (
            <div className="mt-2">
              {footerData.socialTitle && (
                <h3 className="mb-4 font-semibold text-[#01193B]">
                  {footerData.socialTitle}
                </h3>
              )}

              <div className="flex flex-wrap items-center gap-4">
                {socials.map((social, index) => {
                  const Icon = socialIcons[social.platform];

                  if (!Icon) return null;

                  return (
                    <a
                      key={social._id || index}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label || social.platform}
                      title={social.label || social.platform}
                      className={`text-slate-500 transition-colors ${
                        socialHover[social.platform] ||
                        "hover:text-[#467B23]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM BAR */}
      {(footerData.showCopyright !== false ||
        footerData.showCredit !== false) && (
        <div className="mt-12 border-t border-slate-300 pt-8 text-center text-xs font-medium text-slate-500">

          {footerData.showCopyright !== false &&
            footerData.copyrightText && (
              <p className="text-[#467B23]">
                &copy; {new Date().getFullYear()}{" "}
                {footerData.copyrightText}
              </p>
            )}

          {footerData.showCredit !== false &&
            footerData.creditName && (
              <p className="mt-3">
                {footerData.creditLabel ||
                  "Designed & Developed by"}{" "}

                {footerData.creditUrl ? (
                  <a
                    href={footerData.creditUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#467B23] transition-colors hover:text-[#004DA3] hover:underline"
                  >
                    {footerData.creditName}
                  </a>
                ) : (
                  <span className="font-semibold text-[#467B23]">
                    {footerData.creditName}
                  </span>
                )}
              </p>
            )}
        </div>
      )}
    </footer>
  );
}
