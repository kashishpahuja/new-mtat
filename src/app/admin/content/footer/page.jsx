
"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/adminApi";

const defaultFooter = {
  logo: "/Images/logo.webp",
  description: "",
  address: "",
  quickLinksTitle: "Quick Links",
  quickLinks: [],
  contactTitle: "Contact Us",
  emailAddresses: [],
  phoneNumbers: [],
  faxLabel: "Fax",
  fax: "",
  socialTitle: "Follow Us",
  socialLinks: [],
  legalTitle: "Legal Information",
  copyrightText: "",
  showCopyright: true,
  showCredit: true,
  creditLabel: "Designed & Developed by",
  creditName: "",
  creditUrl: "",
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#467B23]";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
    </label>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
      <input
        type="checkbox"
        checked={!!checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[#467B23]"
      />
      {label}
    </label>
  );
}

function Section({ title, description, children }) {
  return (
    <section className="space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
      <div>
        <h2 className="font-bold text-[#01193B]">{title}</h2>
        {description && (
          <p className="mt-1 text-xs text-gray-500">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function RemoveButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
    >
      Remove
    </button>
  );
}

export default function FooterSettings() {
  const [form, setForm] = useState(defaultFooter);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    apiRequest("/footer")
      .then(({ footer }) => {
        if (!active || !footer) return;

        setForm({
          ...defaultFooter,
          ...footer,

          emailAddresses:
            footer.emailAddresses?.length
              ? footer.emailAddresses
              : footer.email
                ? [{ label: "Email", email: footer.email, enabled: true }]
                : [],

          phoneNumbers: (footer.phoneNumbers || []).map((item) =>
            typeof item === "string"
              ? { label: "Phone", number: item, enabled: true }
              : item
          ),

          quickLinks: footer.quickLinks || [],
          socialLinks: footer.socialLinks || [],
        });
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load footer.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSuccess("");
  };

  const updateItem = (field, index, key, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      ),
    }));
    setSuccess("");
  };

  const addItem = (field, item) => {
    setForm((prev) => ({
      ...prev,
      [field]: [...prev[field], item],
    }));
  };

  const removeItem = (field, index) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const moveItem = (field, index, direction) => {
    setForm((prev) => {
      const items = [...prev[field]];
      const target = index + direction;

      if (target < 0 || target >= items.length) return prev;

      [items[index], items[target]] = [items[target], items[index]];

      return { ...prev, [field]: items };
    });
  };

  const saveSettings = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        ...form,
        email: form.emailAddresses.find(
          (item) => item.enabled && item.email
        )?.email || "",
      };

      const response = await apiRequest("/footer/admin", {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      setSuccess(response.message || "Footer saved successfully.");
    } catch (err) {
      setError(err.message || "Unable to save footer settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-6 text-sm text-gray-500">Loading footer settings...</p>;
  }

  return (
    <form onSubmit={saveSettings} className="space-y-7">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#467B23]">
          Website Content
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#01193B] sm:text-3xl">
          Footer Settings
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Manage every section, link and contact detail displayed in your
          website footer.
        </p>
      </header>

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

      {/* BRAND INFORMATION */}
      <Section
        title="Brand Information"
        description="Logo, company description and address displayed below the logo."
      >
        <Field
          label="Logo Image Path / URL"
          value={form.logo}
          onChange={(v) => update("logo", v)}
          placeholder="/Images/logo.webp"
        />

        {form.logo && (
          <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
            <img
              src={form.logo}
              alt="Footer logo preview"
              className="h-16 w-auto object-contain"
            />
          </div>
        )}

        <label className="block">
          <span className={labelClass}>Company Description</span>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            className={inputClass}
            placeholder="Enter company description..."
          />
        </label>

        <label className="block">
          <span className={labelClass}>Company Address</span>
          <textarea
            rows={3}
            value={form.address}
            onChange={(e) => update("address", e.target.value)}
            className={inputClass}
            placeholder="Enter complete company address..."
          />
          <span className="mt-1 block text-xs text-gray-400">
            This will appear directly below the logo and description.
          </span>
        </label>
      </Section>

      {/* QUICK LINKS */}
      <Section
        title="Quick Links"
        description="Edit section heading, add links, change labels and reorder them."
      >
        <Field
          label="Section Heading"
          value={form.quickLinksTitle}
          onChange={(v) => update("quickLinksTitle", v)}
          placeholder="Quick Links"
        />

        <button
          type="button"
          onClick={() => addItem("quickLinks", {
            label: "",
            href: "",
            enabled: true,
          })}
          className="rounded-lg border border-[#467B23] px-4 py-2 text-sm font-semibold text-[#467B23]"
        >
          + Add Link
        </button>

        {form.quickLinks.map((link, index) => (
          <div
            key={link._id || index}
            className="space-y-3 rounded-xl border border-gray-100 bg-gray-50 p-4"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Link Label"
                value={link.label}
                onChange={(v) => updateItem("quickLinks", index, "label", v)}
                placeholder="Home"
              />
              <Field
                label="Link URL"
                value={link.href}
                onChange={(v) => updateItem("quickLinks", index, "href", v)}
                placeholder="/about"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Toggle
                checked={link.enabled}
                onChange={(v) => updateItem("quickLinks", index, "enabled", v)}
                label="Show this link"
              />

              <div className="flex gap-2">
                <button type="button" disabled={index === 0}
                  onClick={() => moveItem("quickLinks", index, -1)}
                  className="rounded-lg border px-3 py-2 text-sm disabled:opacity-30">
                  ↑
                </button>
                <button type="button" disabled={index === form.quickLinks.length - 1}
                  onClick={() => moveItem("quickLinks", index, 1)}
                  className="rounded-lg border px-3 py-2 text-sm disabled:opacity-30">
                  ↓
                </button>
                <RemoveButton onClick={() => removeItem("quickLinks", index)} />
              </div>
            </div>
          </div>
        ))}
      </Section>

      {/* CONTACT INFORMATION */}
      <Section
        title="Contact Information"
        description="Manage multiple labelled email addresses, telephone numbers and fax."
      >
        <Field
          label="Section Heading"
          value={form.contactTitle}
          onChange={(v) => update("contactTitle", v)}
          placeholder="Contact Us"
        />

        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-gray-700">Email Addresses</h3>
          <button type="button"
            onClick={() => addItem("emailAddresses", {
              label: "Email", email: "", enabled: true,
            })}
            className="text-sm font-semibold text-[#467B23]">
            + Add Email
          </button>
        </div>

        {form.emailAddresses.map((item, index) => (
          <div key={item._id || index}
            className="space-y-3 rounded-xl border border-gray-100 bg-gray-50 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Display Label" value={item.label}
                onChange={(v) => updateItem("emailAddresses", index, "label", v)}
                placeholder="General Enquiries" />
              <Field label="Email Address" type="email" value={item.email}
                onChange={(v) => updateItem("emailAddresses", index, "email", v)}
                placeholder="info@mtaindia.in" />
            </div>
            <div className="flex items-center justify-between">
              <Toggle checked={item.enabled}
                onChange={(v) => updateItem("emailAddresses", index, "enabled", v)}
                label="Show email" />
              <RemoveButton onClick={() => removeItem("emailAddresses", index)} />
            </div>
          </div>
        ))}

        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-gray-700">Phone Numbers</h3>
          <button type="button"
            onClick={() => addItem("phoneNumbers", {
              label: "Office", number: "", enabled: true,
            })}
            className="text-sm font-semibold text-[#467B23]">
            + Add Phone
          </button>
        </div>

        {form.phoneNumbers.map((item, index) => (
          <div key={item._id || index}
            className="space-y-3 rounded-xl border border-gray-100 bg-gray-50 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Display Label" value={item.label}
                onChange={(v) => updateItem("phoneNumbers", index, "label", v)}
                placeholder="Office / Sales / Support" />
              <Field label="Phone Number" value={item.number}
                onChange={(v) => updateItem("phoneNumbers", index, "number", v)}
                placeholder="+91 160 4624748" />
            </div>
            <div className="flex items-center justify-between">
              <Toggle checked={item.enabled}
                onChange={(v) => updateItem("phoneNumbers", index, "enabled", v)}
                label="Show phone number" />
              <RemoveButton onClick={() => removeItem("phoneNumbers", index)} />
            </div>
          </div>
        ))}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Fax Label" value={form.faxLabel}
            onChange={(v) => update("faxLabel", v)} placeholder="Fax" />
          <Field label="Fax Number" value={form.fax}
            onChange={(v) => update("fax", v)} placeholder="Fax number" />
        </div>
      </Section>

      {/* SOCIAL MEDIA */}
      <Section
        title="Social Media"
        description="Add, edit, hide or remove social media profiles."
      >
        <Field label="Section Heading" value={form.socialTitle}
          onChange={(v) => update("socialTitle", v)} placeholder="Follow Us" />

        <button type="button"
          onClick={() => addItem("socialLinks", {
            platform: "facebook",
            label: "Facebook",
            url: "",
            enabled: true,
          })}
          className="rounded-lg border border-[#467B23] px-4 py-2 text-sm font-semibold text-[#467B23]">
          + Add Social Link
        </button>

        {form.socialLinks.map((item, index) => (
          <div key={item._id || index}
            className="space-y-3 rounded-xl border border-gray-100 bg-gray-50 p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <label>
                <span className={labelClass}>Platform</span>
                <select value={item.platform}
                  onChange={(e) => updateItem("socialLinks", index, "platform", e.target.value)}
                  className={inputClass}>
                  <option value="facebook">Facebook</option>
                  <option value="instagram">Instagram</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="youtube">YouTube</option>
                </select>
              </label>

              <Field label="Display Label" value={item.label}
                onChange={(v) => updateItem("socialLinks", index, "label", v)}
                placeholder="Facebook" />

              <Field label="Profile URL" value={item.url}
                onChange={(v) => updateItem("socialLinks", index, "url", v)}
                placeholder="https://..." />
            </div>

            <div className="flex items-center justify-between">
              <Toggle checked={item.enabled}
                onChange={(v) => updateItem("socialLinks", index, "enabled", v)}
                label="Show social profile" />
              <RemoveButton onClick={() => removeItem("socialLinks", index)} />
            </div>
          </div>
        ))}
      </Section>

      {/* LEGAL INFORMATION */}
      {/* <Section
        title="Legal Information"
        description="The legal page links are loaded dynamically from your Legal Pages module."
      >
        <Field label="Legal Section Heading" value={form.legalTitle}
          onChange={(v) => update("legalTitle", v)}
          placeholder="Legal Information" />
        <p className="text-xs text-gray-500">
          Add or edit individual legal page titles and content in the Legal Pages admin section.
        </p>
      </Section> */}

      {/* COPYRIGHT AND CREDIT */}
      <Section
        title="Copyright & Developer Credit"
        description="Manage the bottom bar of your website footer."
      >
        <Toggle checked={form.showCopyright}
          onChange={(v) => update("showCopyright", v)}
          label="Show copyright text" />

        <Field label="Copyright Text" value={form.copyrightText}
          onChange={(v) => update("copyrightText", v)}
          placeholder="MTAT Technologies Private Limited. All Rights Reserved." />

        <Toggle checked={form.showCredit}
          onChange={(v) => update("showCredit", v)}
          label="Show developer credit" />

        <Field label="Credit Label" value={form.creditLabel}
          onChange={(v) => update("creditLabel", v)}
          placeholder="Designed & Developed by" />

        <Field label="Credit Name" value={form.creditName}
          onChange={(v) => update("creditName", v)}
          placeholder="Digital Paaji" />

        <Field label="Credit Website URL" value={form.creditUrl}
          onChange={(v) => update("creditUrl", v)}
          placeholder="https://digitalpaaji.com" />
      </Section>

      {/* SAVE */}
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white/95 p-4 shadow-xl backdrop-blur">
        <p className="text-xs text-gray-500">
          All footer changes will appear on the public website after saving.
        </p>
        <button type="submit" disabled={saving}
          className="rounded-xl bg-[#467B23] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#365e1c] disabled:opacity-60">
          {saving ? "Saving..." : "Save Footer Changes"}
        </button>
      </div>
    </form>
  );
}



// "use client";

// import { useEffect, useState } from "react";
// import { apiRequest } from "../../../lib/adminApi";

// const defaultFooter = {
//   logo: "/Images/logo.webp",
//   description: "",
//   quickLinks: [],
//   email: "",
//   phoneNumbers: [],
//   fax: "",
//   socialLinks: [],
//   copyrightText: "",
//   creditLabel: "Designed & Developed by",
//   creditName: "",
//   creditUrl: "",
// };

// export default function FooterSettings() {
//   const [form, setForm] = useState(defaultFooter);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   useEffect(() => {
//     let active = true;

//     apiRequest("/footer")
//       .then((data) => {
//         if (active && data.footer) {
//           setForm({
//             ...defaultFooter,
//             ...data.footer,
//             quickLinks: data.footer.quickLinks || [],
//             phoneNumbers: data.footer.phoneNumbers || [],
//             socialLinks: data.footer.socialLinks || [],
//           });
//         }
//       })
//       .catch((err) => {
//         if (active) setError(err.message || "Unable to load footer settings");
//       })
//       .finally(() => {
//         if (active) setLoading(false);
//       });

//     return () => {
//       active = false;
//     };
//   }, []);

//   const update = (field, value) => {
//     setForm((prev) => ({ ...prev, [field]: value }));
//   };

//   const updateArrayItem = (field, index, key, value) => {
//     setForm((prev) => ({
//       ...prev,
//       [field]: prev[field].map((item, i) =>
//         i === index
//           ? typeof item === "string"
//             ? value
//             : { ...item, [key]: value }
//           : item
//       ),
//     }));
//   };

//   const addItem = (field, item) => {
//     setForm((prev) => ({
//       ...prev,
//       [field]: [...prev[field], item],
//     }));
//   };

//   const removeItem = (field, index) => {
//     setForm((prev) => ({
//       ...prev,
//       [field]: prev[field].filter((_, i) => i !== index),
//     }));
//   };

//   const saveSettings = async (event) => {
//     event.preventDefault();

//     try {
//       setSaving(true);
//       setError("");
//       setSuccess("");

//       const response = await apiRequest("/footer/admin", {
//         method: "PUT",
//         body: JSON.stringify(form),
//       });

//       setForm({
//         ...defaultFooter,
//         ...response.footer,
//       });

//       setSuccess(response.message || "Footer settings saved successfully.");
//     } catch (err) {
//       setError(err.message || "Unable to save footer settings");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const inputClass =
//     "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#467B23]";

//   const labelClass =
//     "mb-2 block text-sm font-semibold text-gray-700";

//   if (loading) {
//     return <p className="p-6 text-sm text-gray-500">Loading footer settings...</p>;
//   }

//   return (
//     <form onSubmit={saveSettings} className="space-y-7">
//       <section>
//         <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#467B23]">
//           Website Content
//         </p>
//         <h1 className="mt-2 text-2xl font-bold text-[#01193B] sm:text-3xl">
//           Footer Settings
//         </h1>
//         <p className="mt-2 text-sm text-gray-500">
//           Manage your website footer content, links, contact information and social profiles.
//         </p>
//       </section>

//       {(error || success) && (
//         <div
//           className={`rounded-xl border px-4 py-3 text-sm ${
//             error
//               ? "border-red-200 bg-red-50 text-red-700"
//               : "border-green-200 bg-green-50 text-green-700"
//           }`}
//         >
//           {error || success}
//         </div>
//       )}

//       {/* Brand details */}
//       <section className="space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
//        <div>
//           <h2 className="font-bold text-[#01193B]">Brand Information</h2>
//           <p className="mt-1 text-xs text-gray-500">
//             Footer logo and company description.
//           </p>
//         </div>

//         {/*  <label className="block">
//           <span className={labelClass}>Logo Image Path</span>
//           <input
//             value={form.logo}
//             onChange={(e) => update("logo", e.target.value)}
//             placeholder="/Images/logo.webp"
//             className={inputClass}
//           />
//           <span className="mt-1 block text-xs text-gray-400">
//             Enter an existing public image path or uploaded image URL.
//           </span>
//         </label>

//         {form.logo && (
//           <div className="rounded-xl border border-gray-100 bg-slate-50 p-4">
//             <img
//               src={form.logo}
//               alt="Footer logo preview"
//               className="h-14 w-auto object-contain"
//             />
//           </div>
//         )} */}

//         <label className="block">
//           <span className={labelClass}>Footer Description</span>
//           <textarea
//             rows={4}
//             value={form.description}
//             onChange={(e) => update("description", e.target.value)}
//             className={inputClass}
//             placeholder="Company description..."
//           />
//         </label>
//       </section>

//       {/* Quick links */}
//       <section className="space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div>
//             <h2 className="font-bold text-[#01193B]">Quick Links</h2>
//             <p className="mt-1 text-xs text-gray-500">
//               Manage the main navigation links shown in the footer.
//             </p>
//           </div>

//           <button
//             type="button"
//             onClick={() => addItem("quickLinks", { label: "", href: "" })}
//             className="rounded-lg border border-[#467B23] px-4 py-2 text-sm font-semibold text-[#467B23] hover:bg-[#467B23]/5"
//           >
//             + Add Link
//           </button>
//         </div>

//         {form.quickLinks.map((link, index) => (
//           <div key={link._id || index} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
//             <input
//               value={link.label}
//               onChange={(e) =>
//                 updateArrayItem("quickLinks", index, "label", e.target.value)
//               }
//               placeholder="Link label"
//               className={inputClass}
//             />

//             <input
//               value={link.href}
//               onChange={(e) =>
//                 updateArrayItem("quickLinks", index, "href", e.target.value)
//               }
//               placeholder="/about or https://example.com"
//               className={inputClass}
//             />

//             <button
//               type="button"
//               onClick={() => removeItem("quickLinks", index)}
//               className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
//             >
//               Remove
//             </button>
//           </div>
//         ))}
//       </section>

//       {/* Contact information */}
//       <section className="space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
//         <div>
//           <h2 className="font-bold text-[#01193B]">Contact Information</h2>
//           <p className="mt-1 text-xs text-gray-500">
//             Email, telephone numbers and fax details.
//           </p>
//         </div>

//         <label className="block">
//           <span className={labelClass}>Email Address</span>
//           <input
//             type="email"
//             value={form.email}
//             onChange={(e) => update("email", e.target.value)}
//             className={inputClass}
//             placeholder="info@mtaindia.in"
//           />
//         </label>

//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <h3 className="text-sm font-semibold text-gray-700">
//             Phone Numbers
//           </h3>
//           <button
//             type="button"
//             onClick={() => addItem("phoneNumbers", "")}
//             className="text-sm font-semibold text-[#467B23]"
//           >
//             + Add Phone
//           </button>
//         </div>

//         {form.phoneNumbers.map((phone, index) => (
//           <div key={index} className="flex gap-3">
//             <input
//               value={phone}
//               onChange={(e) =>
//                 updateArrayItem("phoneNumbers", index, null, e.target.value)
//               }
//               className={inputClass}
//               placeholder="Phone number"
//             />
//             <button
//               type="button"
//               onClick={() => removeItem("phoneNumbers", index)}
//               className="rounded-lg border border-red-200 px-4 text-sm font-semibold text-red-600"
//             >
//               Remove
//             </button>
//           </div>
//         ))}

//         <label className="block">
//           <span className={labelClass}>Fax Number</span>
//           <input
//             value={form.fax}
//             onChange={(e) => update("fax", e.target.value)}
//             className={inputClass}
//             placeholder="Fax number"
//           />
//         </label>
//       </section>

//       {/* Social links */}
//       <section className="space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div>
//             <h2 className="font-bold text-[#01193B]">Social Media</h2>
//             <p className="mt-1 text-xs text-gray-500">
//               Add social profiles and choose which icons appear.
//             </p>
//           </div>

//           <button
//             type="button"
//             onClick={() =>
//               addItem("socialLinks", {
//                 platform: "facebook",
//                 url: "",
//                 enabled: true,
//               })
//             }
//             className="rounded-lg border border-[#467B23] px-4 py-2 text-sm font-semibold text-[#467B23]"
//           >
//             + Add Social Link
//           </button>
//         </div>

//         {form.socialLinks.map((social, index) => (
//           <div
//             key={social._id || index}
//             className="grid gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4 sm:grid-cols-[160px_1fr_auto]"
//           >
//             <select
//               value={social.platform}
//               onChange={(e) =>
//                 updateArrayItem("socialLinks", index, "platform", e.target.value)
//               }
//               className={inputClass}
//             >
//               <option value="facebook">Facebook</option>
//               <option value="instagram">Instagram</option>
//               <option value="linkedin">LinkedIn</option>
//               <option value="youtube">YouTube</option>
//             </select>

//             <input
//               value={social.url}
//               onChange={(e) =>
//                 updateArrayItem("socialLinks", index, "url", e.target.value)
//               }
//               placeholder="Social profile URL"
//               className={inputClass}
//             />

//             <button
//               type="button"
//               onClick={() => removeItem("socialLinks", index)}
//               className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600"
//             >
//               Remove
//             </button>

//             <label className="flex items-center gap-2 text-sm text-gray-600 sm:col-span-3">
//               <input
//                 type="checkbox"
//                 checked={social.enabled}
//                 onChange={(e) =>
//                   updateArrayItem("socialLinks", index, "enabled", e.target.checked)
//                 }
//                 className="accent-[#467B23]"
//               />
//               Show this social icon in the footer
//             </label>
//           </div>
//         ))}
//       </section>

//       {/* Copyright */}
//       {/* <section className="space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
//         <div>
//           <h2 className="font-bold text-[#01193B]">Copyright & Credit</h2>
//           <p className="mt-1 text-xs text-gray-500">
//             Manage the footer's bottom bar.
//           </p>
//         </div>

//         <label className="block">
//           <span className={labelClass}>Copyright Text</span>
//           <input
//             value={form.copyrightText}
//             onChange={(e) => update("copyrightText", e.target.value)}
//             className={inputClass}
//           />
//         </label>

//         <div className="grid gap-4 sm:grid-cols-2">
//           <label className="block">
//             <span className={labelClass}>Credit Label</span>
//             <input
//               value={form.creditLabel}
//               onChange={(e) => update("creditLabel", e.target.value)}
//               className={inputClass}
//             />
//           </label>

//           <label className="block">
//             <span className={labelClass}>Credit Name</span>
//             <input
//               value={form.creditName}
//               onChange={(e) => update("creditName", e.target.value)}
//               className={inputClass}
//             />
//           </label>
//         </div>

//         <label className="block">
//           <span className={labelClass}>Credit Website URL</span>
//           <input
//             value={form.creditUrl}
//             onChange={(e) => update("creditUrl", e.target.value)}
//             className={inputClass}
//           />
//         </label>
//       </section> */}

//       {/* Save bar */}
//       <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white/95 p-4 shadow-xl backdrop-blur">
//         <p className="text-xs text-gray-500">
//           Changes appear on the public website after saving.
//         </p>

//         <button
//           type="submit"
//           disabled={saving}
//           className="rounded-xl bg-[#467B23] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#365e1c] disabled:opacity-60"
//         >
//           {saving ? "Saving..." : "Save Footer Changes"}
//         </button>
//       </div>
//     </form>
//   );
// }