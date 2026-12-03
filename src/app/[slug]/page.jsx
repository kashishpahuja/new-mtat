"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8002/api";

export default function LegalPage() {
  const params = useParams();
  const slug = params.slug;

  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;

    let active = true;

    const loadPage = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/legal-pages/${encodeURIComponent(slug)}`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Page not found");
        }

        if (active) setPage(data.page);
      } catch (err) {
        if (active) setError(err.message || "Unable to load page");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPage();

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-5">
        <p className="text-sm text-gray-500">Loading page...</p>
      </main>
    );
  }

  if (error || !page) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <h1 className="text-3xl font-bold text-[#01193B]">
          Page Not Found
        </h1>
        <p className="mt-3 text-gray-500">
          {error || "The requested page is unavailable."}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      {/* Page Hero */}
    <section
  className="h-[400px]  relative overflow-hidden bg-[#01193B] bg-[url('/Images/banner.webp')] bg-cover bg-center bg-no-repeat px-5 py-20 text-white sm:py-24"
>
  {/* Dark overlay for text readability */}
  <div className="absolute inset-0 bg-[#01193B]/55" />

  <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#467B23]/20 blur-3xl" />

  <div className="relative mx-auto max-w-7xl">
    <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4c58c]">
      MTAT Technologies
    </p>

    <h1 className="mt-5 max-w-4xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
      {page.title}
    </h1>

    <div className="mt-5 h-1 w-16 rounded-full bg-[#467B23]" />
  </div>
</section>



      {/* Page Content */}
      <section className="px-5 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl">
          {page.intro && (
            <p className="mb-10 whitespace-pre-line text-base leading-8 text-gray-600">
              {page.intro}
            </p>
          )}

          <div className="space-y-10">
            {page.sections?.map((section, index) => (
              <article key={section._id || index}>
                {section.heading && (
                  <h2 className="mb-4 text-lg font-semibold text-[#01193B] sm:text-2xl">
                    {section.heading}
                  </h2>
                )}

                {section.content && (
                  <div className="whitespace-pre-line text-[15px] leading-8 text-gray-600">
                    {section.content}
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="mt-14 border-t border-gray-100 pt-6">
            <p className="text-xs text-gray-400">
              Last updated:{" "}
              {page.updatedAt
                ? new Date(page.updatedAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })
                : "—"}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}