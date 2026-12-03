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

        if (!footerResponse.ok) {
          throw new Error("Unable to load footer settings");
        }

        const footerData = await footerResponse.json();
        const legalData = legalResponse.ok
          ? await legalResponse.json()
          : { pages: [] };

        if (active) {
          setFooter(footerData.footer);
          setLegalPages(legalData.pages || []);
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

  if (!footer) return null;

  return (
    <footer className="border-t border-slate-300 bg-slate-100 px-4 py-10 sm:px-6 md:px-12 lg:px-24 xl:px-40">
      <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-[1fr_auto_auto] md:gap-16">
        {/* Column 1: Logo & Description */}
        <div className="flex flex-col items-start gap-4">
          <Link href="/">
            <img
              src={footer.logo || "/Images/logo.webp"}
              alt="MTAT Technologies Logo"
              className="h-12 w-auto object-contain"
            />
          </Link>

          <p className="max-w-md whitespace-pre-line text-sm leading-7 text-slate-600">
            {footer.description}
          </p>
        </div>

        {/* Column 2: Quick Links & Legal Pages */}
        <div className="grid grid-cols-2 gap-x-10 gap-y-8 text-sm text-slate-700">
          <nav className="flex flex-col gap-4">
            {footer.quickLinks?.map((link, index) => (
              <Link
                key={link._id || `${link.href}-${index}`}
                href={link.href || "/"}
                className="transition-colors hover:text-[#467B23]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {legalPages.length > 0 && (
            <nav className="flex flex-col gap-4">
              <p className="font-semibold text-[#01193B]">
                Legal Information
              </p>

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
          )}
        </div>

        {/* Column 3: Contact & Social Links */}
        <div className="flex flex-col items-start gap-5 text-sm text-slate-700">
          {footer.email && (
            <a
              href={`mailto:${footer.email}`}
              className="flex items-center gap-2 transition-colors hover:text-[#004DA3]"
            >
              <FaEnvelope className="shrink-0 text-[#004DA3]" />
              {footer.email}
            </a>
          )}

          {(footer.phoneNumbers?.length > 0 || footer.fax) && (
            <div className="flex items-start gap-2">
              <FaPhoneAlt className="mt-1 shrink-0 text-[#004DA3]" />

              <div>
                {footer.phoneNumbers?.map((phone, index) => (
                  <React.Fragment key={`${phone}-${index}`}>
                    <a
                      href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                      className="transition-colors hover:text-[#004DA3]"
                    >
                      {phone}
                    </a>
                    {index !== footer.phoneNumbers.length - 1 && <br />}
                  </React.Fragment>
                ))}

                {footer.fax && (
                  <p className="mt-1 text-xs text-slate-500">
                    Fax: {footer.fax}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Social Media */}
          <div className="mt-2 flex items-center gap-4">
            {footer.socialLinks
              ?.filter((social) => social.enabled && social.url)
              .map((social) => {
                const Icon = socialIcons[social.platform];

                if (!Icon) return null;

                return (
                  <a
                    key={social._id || social.platform}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.platform}
                    className={`text-slate-500 transition-colors ${
                      socialHover[social.platform] || "hover:text-[#467B23]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                );
              })}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="mt-12 border-t border-slate-300 pt-8 text-center text-xs font-medium text-slate-500">
        <p className="text-[#467B23]">
          &copy; {new Date().getFullYear()} {footer.copyrightText}
        </p>

        {footer.creditName && (
          <p className="mt-3">
            {footer.creditLabel || "Designed & Developed by"}{" "}
            <a
              href={footer.creditUrl || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#467B23] transition-colors hover:text-[#004DA3] hover:underline"
            >
              {footer.creditName}
            </a>
          </p>
        )}
      </div>
    </footer>
  );
}





// import React from "react";
// import Link from "next/link";
// import {
//   FaFacebookF,
//   FaInstagram,
//   FaLinkedinIn,
//   FaYoutube,
//   FaPhoneAlt,
//   FaEnvelope,
// } from "react-icons/fa";

// const Footer = () => (
//   <footer className="border-t border-slate-300 bg-slate-100 px-4 py-10 sm:px-6 md:px-12 lg:px-24 xl:px-40">
//     <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-[1fr_auto_auto] md:gap-16">

//       {/* Column 1: Logo & Description */}
//       <div className="flex flex-col items-start gap-4">
//         <Link href="/">
//           <img
//             src="/Images/logo.webp"
//             alt="MTAT Technologies Logo"
//             className="h-12 w-auto object-contain"
//           />
//         </Link>

//         <p className="max-w-md text-sm leading-7 text-slate-600">
//           One Stop Solution Providers. Advanced CNC machinery, automated
//           tooling solutions, and precision manufacturing for global
//           industries.
//         </p>
//       </div>

//       {/* Column 2: Quick Links */}
//       <nav className="grid  gap-x-12 gap-y-4 text-sm text-slate-700">
//         {[
//           { label: "Home", href: "/" },
//           { label: "Our Presence", href: "/our-presence" },
//           { label: "About", href: "/about" },
//           { label: "Contact", href: "/contact" },
//         ].map((link) => (
//           <Link
//             key={link.label}
//             href={link.href}
//             className="transition-colors hover:text-[#467B23]"
//           >
//             {link.label}
//           </Link>
//         ))}
//       </nav>

//       {/* Column 3: Contact & Social Links */}
//       <div className="flex flex-col items-start gap-5 text-sm text-slate-700">

//         <a
//           href="mailto:info@mtaindia.in"
//           className="flex items-center gap-2 transition-colors hover:text-[#004DA3]"
//         >
//           <FaEnvelope className="shrink-0 text-[#004DA3]" />
//           info@mtaindia.in
//         </a>

//         <div className="flex items-start gap-2">
//           <FaPhoneAlt className="mt-1 shrink-0 text-[#004DA3]" />
//           <div>
//             <a
//               href="tel:01604624748"
//               className="transition-colors hover:text-[#004DA3]"
//             >
//               0160-4624748
//             </a>
//             <br />
//             <a
//               href="tel:01604635748"
//               className="transition-colors hover:text-[#004DA3]"
//             >
//               0160-4635748
//             </a>
//             <p className="mt-1 text-xs text-slate-500">
//               Fax: 0160-4634748
//             </p>
//           </div>
//         </div>

//         {/* Social Media */}
//         <div className="mt-2 flex items-center gap-4">
//           <a
//             href="https://www.facebook.com/people/MTAT-Technologies-Private-Limited/61562506565764/"
//             target="_blank"
//             rel="noopener noreferrer"
//             aria-label="Facebook"
//             className="text-slate-500 transition-colors hover:text-[#1877F2]"
//           >
//             <FaFacebookF className="h-5 w-5" />
//           </a>

//           <a
//             href="https://www.instagram.com/mtattpl/"
//             target="_blank"
//             rel="noopener noreferrer"
//             aria-label="Instagram"
//             className="text-slate-500 transition-colors hover:text-pink-600"
//           >
//             <FaInstagram className="h-5 w-5" />
//           </a>

//           <a
//             href="https://in.linkedin.com/company/mtat-technologies-private-limited"
//             target="_blank"
//             rel="noopener noreferrer"
//             aria-label="LinkedIn"
//             className="text-slate-500 transition-colors hover:text-[#0077B5]"
//           >
//             <FaLinkedinIn className="h-5 w-5" />
//           </a>

//           <a
//             href="https://www.youtube.com/@mtatpl"
//             target="_blank"
//             rel="noopener noreferrer"
//             aria-label="YouTube"
//             className="text-slate-500 transition-colors hover:text-red-600"
//           >
//             <FaYoutube className="h-5 w-5" />
//           </a>
//         </div>
//       </div>
//     </div>


// {/* Bottom Bar */}
// <div className="mt-12 border-t border-slate-300 font-medium pt-8 text-center text-xs text-slate-500">
//   <p className="text-[#467B23] ">
//     &copy; {new Date().getFullYear()} MTAT Technologies Private Limited.
//     All Rights Reserved.
//   </p>

 
//   <p className="mt-3">
//     Designed & Developed by{" "}
//     <a
//       href="https://digitalpaaji.com"
//       target="_blank"
//       rel="noopener noreferrer"
//       className="font-semibold text-[#467B23] transition-colors hover:text-[#004DA3] hover:underline"
//     >
//       Digital Paaji
//     </a>
//   </p>


// </div>

//   </footer>
// );

// export default Footer;
