"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "../../../lib/adminApi";

const emptyPage = {
  title: "",
  slug: "",
  metaTitle: "",
  metaDescription: "",
  intro: "",
  sections: [{ heading: "", content: "" }],
  published: false,
};

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function LegalPagesAdmin() {
  const [pages, setPages] = useState([]);
  const [form, setForm] = useState(emptyPage);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadPages = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/legal-pages/admin");
      setPages(data.pages || []);
    } catch (err) {
      setError(err.message || "Unable to load pages");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPages();
  }, []);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateSection = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.map((section, i) =>
        i === index ? { ...section, [field]: value } : section
      ),
    }));
  };

  const addSection = () => {
    setForm((prev) => ({
      ...prev,
      sections: [...prev.sections, { heading: "", content: "" }],
    }));
  };

  const removeSection = (index) => {
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index),
    }));
  };

  const resetForm = () => {
    setForm(emptyPage);
    setEditingId(null);
    setError("");
    setSuccess("");
  };

  const editPage = (page) => {
    setEditingId(page._id);
    setForm({
      title: page.title || "",
      slug: page.slug || "",
      metaTitle: page.metaTitle || "",
      metaDescription: page.metaDescription || "",
      intro: page.intro || "",
      sections:
        page.sections?.length > 0
          ? page.sections.map((section) => ({
              heading: section.heading || "",
              content: section.content || "",
            }))
          : [{ heading: "", content: "" }],
      published: Boolean(page.published),
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const savePage = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Please enter a page title.");
      return;
    }

    if (!form.slug.trim()) {
      setError("Please enter a page URL slug.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        ...form,
        slug: createSlug(form.slug),
        sections: form.sections.filter(
          (section) =>
            section.heading.trim() || section.content.trim()
        ),
      };

      const url = editingId
        ? `/legal-pages/admin/${editingId}`
        : "/legal-pages/admin";

      const response = await apiRequest(url, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setSuccess(response.message || "Page saved successfully.");
      resetForm();
      await loadPages();
    } catch (err) {
      setError(err.message || "Unable to save page");
    } finally {
      setSaving(false);
    }
  };

  const deletePage = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this page?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await apiRequest(`/legal-pages/admin/${id}`, {
        method: "DELETE",
      });

      setSuccess(response.message || "Page deleted successfully.");

      if (editingId === id) resetForm();

      await loadPages();
    } catch (err) {
      setError(err.message || "Unable to delete page");
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#467B23]">
            Website Content
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[#01193B] sm:text-3xl">
            Legal & Information Pages
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Create and manage Terms & Conditions, Privacy Policy,
            Disclaimer and other website pages.
          </p>
        </div>

        <button
          type="button"
          onClick={resetForm}
          className="rounded-xl bg-[#01193B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#467B23]"
        >
          + Create New Page
        </button>
      </section>

      {(error || success) && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {error || success}
        </div>
      )}

      {/* Editor */}
      <form
        onSubmit={savePage}
        className="space-y-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 pb-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-[#01193B]">
              {editingId ? "Edit Page" : "Create New Page"}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Add page details and its content below.
            </p>
          </div>

          {editingId && (
            <span className="w-fit rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              Editing existing page
            </span>
          )}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">
              Page Title *
            </span>
            <input
              required
              value={form.title}
              onChange={(e) => {
                const title = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  title,
                  slug: editingId
                    ? prev.slug
                    : createSlug(title),
                }));
              }}
              placeholder="e.g. Privacy Policy"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#467B23]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">
              URL Slug *
            </span>
            <input
              required
              value={form.slug}
              onChange={(e) =>
                updateField("slug", createSlug(e.target.value))
              }
              placeholder="privacy-policy"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#467B23]"
            />
            <span className="mt-1 block text-xs text-gray-400">
              Website URL: /{form.slug || "your-page-slug"}
            </span>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">
              SEO Meta Title
            </span>
            <input
              value={form.metaTitle}
              onChange={(e) => updateField("metaTitle", e.target.value)}
              placeholder="SEO page title"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#467B23]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">
              SEO Meta Description
            </span>
            <input
              value={form.metaDescription}
              onChange={(e) =>
                updateField("metaDescription", e.target.value)
              }
              placeholder="Short description for search engines"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#467B23]"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-gray-700">
            Introduction
          </span>
          <textarea
            rows={4}
            value={form.intro}
            onChange={(e) => updateField("intro", e.target.value)}
            placeholder="Write a short introduction for this page..."
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm leading-6 outline-none focus:border-[#467B23]"
          />
        </label>

        {/* Dynamic sections */}
        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-bold text-[#01193B]">Page Sections</h3>
              <p className="mt-1 text-xs text-gray-500">
                Add as many headings and content sections as needed.
              </p>
            </div>

            <button
              type="button"
              onClick={addSection}
              className="w-fit rounded-lg border border-[#467B23] px-4 py-2.5 text-sm font-semibold text-[#467B23] hover:bg-[#467B23]/5"
            >
              + Add Section
            </button>
          </div>

          {form.sections.map((section, index) => (
            <div
              key={index}
              className="space-y-4 rounded-xl border border-gray-200 bg-gray-50/70 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#01193B]">
                  Section {index + 1}
                </h4>

                <button
                  type="button"
                  onClick={() => removeSection(index)}
                  className="text-xs font-semibold text-red-600 hover:text-red-800"
                >
                  Remove section
                </button>
              </div>

              <input
                value={section.heading}
                onChange={(e) =>
                  updateSection(index, "heading", e.target.value)
                }
                placeholder="Section heading"
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#467B23]"
              />

              <textarea
                rows={6}
                value={section.content}
                onChange={(e) =>
                  updateSection(index, "content", e.target.value)
                }
                placeholder="Write section content here..."
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm leading-6 outline-none focus:border-[#467B23]"
              />
            </div>
          ))}
        </div>

        {/* Publish */}
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => updateField("published", e.target.checked)}
            className="h-4 w-4 accent-[#467B23]"
          />
          <span>
            <span className="block text-sm font-semibold text-[#01193B]">
              Publish this page
            </span>
            <span className="mt-1 block text-xs text-gray-500">
              Published pages are visible on the public website.
            </span>
          </span>
        </label>

        <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#467B23] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#365e1c] disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Save Changes"
                : "Create Page"}
          </button>

          <button
            type="button"
            onClick={resetForm}
            className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Clear Form
          </button>
        </div>
      </form>

      {/* Existing pages */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5 sm:p-6">
          <h2 className="font-bold text-[#01193B]">Existing Pages</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage all your legal and information pages.
          </p>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-gray-500">Loading pages...</p>
        ) : pages.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">
            No pages created yet.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {pages.map((page) => (
              <div
                key={page._id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-[#01193B]">
                      {page.title}
                    </h3>

                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        page.published
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {page.published ? "PUBLISHED" : "DRAFT"}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-xs text-gray-400">
                    /{page.slug}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Last updated:{" "}
                    {page.updatedAt
                      ? new Date(page.updatedAt).toLocaleDateString()
                      : "—"}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  {page.published && (
                    <Link
                      href={`/${page.slug}`}
                      target="_blank"
                      className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                    >
                      View ↗
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => editPage(page)}
                    className="rounded-lg bg-[#01193B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#467B23]"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => deletePage(page._id)}
                    className="rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}