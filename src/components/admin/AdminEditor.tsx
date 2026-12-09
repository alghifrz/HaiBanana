"use client";

import { useCallback, useEffect, useState } from "react";

import { ImagePathField } from "@/components/admin/ImagePathField";
import {
  AddListItemButton,
  ListItemToolbar,
  moveItem,
  uniqueId,
} from "@/components/admin/list-editor-ui";
import type { SiteContent } from "@/types/site-content";
import type { Product } from "@/types/product";

type SaveState = "idle" | "saving" | "saved" | "error";

const fieldClass =
  "mt-1 w-full rounded-xl border border-ink/12 bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-ink">{label}</span>
      {children}
    </label>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-6 shadow-sm">
      <h2 className="font-display text-xl text-primary">{title}</h2>
      {description ? (
        <p className="mt-1 text-sm text-stone">{description}</p>
      ) : null}
      <div className="mt-5 grid gap-4">{children}</div>
    </section>
  );
}

export function AdminEditor() {
  const [site, setSite] = useState<SiteContent | null>(null);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [siteSave, setSiteSave] = useState<SaveState>("idle");
  const [productsSave, setProductsSave] = useState<SaveState>("idle");
  const [previewBusy, setPreviewBusy] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [siteRes, productsRes] = await Promise.all([
          fetch("/api/admin/site"),
          fetch("/api/admin/products"),
        ]);

        if (!siteRes.ok || !productsRes.ok) {
          throw new Error("Gagal memuat konten");
        }

        const siteJson = (await siteRes.json()) as SiteContent;
        const productsJson = (await productsRes.json()) as Product[];
        setSite(siteJson);
        setProducts(productsJson);
      } catch {
        setLoadError("Tidak bisa memuat data. Pastikan Anda sudah login.");
      }
    }

    load();
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }, []);

  const saveSite = useCallback(async () => {
    if (!site) return;
    setSiteSave("saving");
    try {
      const res = await fetch("/api/admin/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(site),
      });
      if (!res.ok) throw new Error("save failed");
      await fetch("/api/admin/preview/exit", { method: "POST" });
      setSiteSave("saved");
      setTimeout(() => setSiteSave("idle"), 2000);
    } catch {
      setSiteSave("error");
    }
  }, [site]);

  const saveProducts = useCallback(async () => {
    if (!products) return;
    setProductsSave("saving");
    try {
      const res = await fetch("/api/admin/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(products),
      });
      if (!res.ok) throw new Error("save failed");
      await fetch("/api/admin/preview/exit", { method: "POST" });
      setProductsSave("saved");
      setTimeout(() => setProductsSave("idle"), 2000);
    } catch {
      setProductsSave("error");
    }
  }, [products]);

  const openPreview = useCallback(async () => {
    if (!site || !products) return;
    setPreviewError(false);
    setPreviewBusy(true);
    try {
      const res = await fetch("/api/admin/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site, products }),
      });
      if (!res.ok) throw new Error("preview failed");
      window.open("/", "_blank", "noopener,noreferrer");
    } catch {
      setPreviewError(true);
    } finally {
      setPreviewBusy(false);
    }
  }, [site, products]);

  if (loadError) {
    return (
      <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        {loadError}
      </p>
    );
  }

  if (!site || !products) {
    return <p className="text-sm text-stone">Memuat konten…</p>;
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-primary">Konten situs</h1>
          <p className="mt-2 text-sm text-stone">
            Perubahan disimpan ke file JSON di folder{" "}
            <code className="rounded bg-ink/5 px-1">content/</code> — tanpa
            database.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void openPreview()}
            disabled={previewBusy}
            className="rounded-xl bg-secondary px-4 py-2 text-sm font-medium text-ink hover:bg-secondary-soft disabled:opacity-60"
          >
            {previewBusy ? "Menyiapkan…" : "Pratinjau perubahan"}
          </button>
          {previewError ? (
            <span className="text-xs text-red-700">Pratinjau gagal.</span>
          ) : null}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-ink/15 px-4 py-2 text-sm font-medium text-ink hover:bg-ink/5"
          >
            Situs publik
          </a>
          <button
            type="button"
            onClick={logout}
            className="rounded-xl border border-ink/15 px-4 py-2 text-sm font-medium text-ink hover:bg-ink/5"
          >
            Keluar
          </button>
        </div>
      </header>

      <Section title="Identitas & SEO" description="Nama brand, judul halaman, dan meta deskripsi.">
        <Field label="Nama brand">
          <input
            className={fieldClass}
            value={site.site.name}
            onChange={(e) =>
              setSite({ ...site, site: { ...site.site, name: e.target.value } })
            }
          />
        </Field>
        <Field label="Judul (title)">
          <input
            className={fieldClass}
            value={site.site.title}
            onChange={(e) =>
              setSite({ ...site, site: { ...site.site, title: e.target.value } })
            }
          />
        </Field>
        <Field label="Tagline">
          <input
            className={fieldClass}
            value={site.site.tagline}
            onChange={(e) =>
              setSite({ ...site, site: { ...site.site, tagline: e.target.value } })
            }
          />
        </Field>
        <Field label="Deskripsi (meta)">
          <textarea
            className={`${fieldClass} min-h-24`}
            value={site.site.description}
            onChange={(e) =>
              setSite({
                ...site,
                site: { ...site.site, description: e.target.value },
              })
            }
          />
        </Field>
        <Field label="URL canonical">
          <input
            className={fieldClass}
            value={site.site.url}
            onChange={(e) =>
              setSite({ ...site, site: { ...site.site, url: e.target.value } })
            }
          />
        </Field>
        <Field label="Keywords (pisahkan dengan koma)">
          <textarea
            className={`${fieldClass} min-h-20`}
            value={site.site.keywords.join(", ")}
            onChange={(e) =>
              setSite({
                ...site,
                site: {
                  ...site.site,
                  keywords: e.target.value
                    .split(",")
                    .map((k) => k.trim())
                    .filter(Boolean),
                },
              })
            }
          />
        </Field>
      </Section>

      <Section
        title="Menu navigasi"
        description="Urutan item mengikuti daftar. Section ID dipakai untuk highlight menu saat scroll."
      >
        {site.navItems.map((item, index) => (
          <div
            key={`nav-${index}-${item.href}`}
            className="grid gap-3 rounded-xl border border-ink/8 p-4"
          >
            <ListItemToolbar
              label={item.label}
              index={index}
              total={site.navItems.length}
              onMoveUp={() =>
                setSite({
                  ...site,
                  navItems: moveItem(site.navItems, index, -1),
                })
              }
              onMoveDown={() =>
                setSite({
                  ...site,
                  navItems: moveItem(site.navItems, index, 1),
                })
              }
              onRemove={() =>
                setSite({
                  ...site,
                  navItems: site.navItems.filter((_, i) => i !== index),
                })
              }
            />
            <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Label">
              <input
                className={fieldClass}
                value={item.label}
                onChange={(e) => {
                  const navItems = [...site.navItems];
                  navItems[index] = { ...item, label: e.target.value };
                  setSite({ ...site, navItems });
                }}
              />
            </Field>
            <Field label="Link (href)">
              <input
                className={fieldClass}
                value={item.href}
                onChange={(e) => {
                  const navItems = [...site.navItems];
                  navItems[index] = { ...item, href: e.target.value };
                  setSite({ ...site, navItems });
                }}
              />
            </Field>
            <Field label="Section ID">
              <input
                className={fieldClass}
                value={item.sectionId ?? ""}
                onChange={(e) => {
                  const navItems = [...site.navItems];
                  const sectionId = e.target.value.trim();
                  navItems[index] = {
                    ...item,
                    sectionId: sectionId || undefined,
                  };
                  setSite({ ...site, navItems });
                }}
              />
            </Field>
            </div>
          </div>
        ))}
        <AddListItemButton
          label="Tambah item menu"
          onClick={() =>
            setSite({
              ...site,
              navItems: [
                ...site.navItems,
                {
                  label: "Menu baru",
                  href: "/#section",
                  sectionId: "section",
                },
              ],
            })
          }
        />
      </Section>

      <Section title="Hero">
        {site.hero.headline.map((line, index) => (
          <div
            key={index}
            className="grid gap-3 rounded-xl border border-ink/8 p-4 sm:grid-cols-2"
          >
            <Field label={`Headline baris ${index + 1}`}>
              <input
                className={fieldClass}
                value={line.text}
                onChange={(e) => {
                  const headline = [...site.hero.headline];
                  headline[index] = { ...line, text: e.target.value };
                  setSite({ ...site, hero: { ...site.hero, headline } });
                }}
              />
            </Field>
            <Field label="Warna teks">
              <select
                className={fieldClass}
                value={line.tone}
                onChange={(e) => {
                  const tone = e.target.value as "primary" | "accent";
                  const headline = [...site.hero.headline];
                  headline[index] = { ...line, tone };
                  setSite({ ...site, hero: { ...site.hero, headline } });
                }}
              >
                <option value="primary">Primary (hijau)</option>
                <option value="accent">Accent (kuning)</option>
              </select>
            </Field>
          </div>
        ))}
        <Field label="Deskripsi hero">
          <textarea
            className={`${fieldClass} min-h-20`}
            value={site.hero.description}
            onChange={(e) =>
              setSite({ ...site, hero: { ...site.hero, description: e.target.value } })
            }
          />
        </Field>
        <ImagePathField
          label="Gambar latar hero"
          value={site.hero.image.src}
          onChange={(src) =>
            setSite({
              ...site,
              hero: {
                ...site.hero,
                image: { ...site.hero.image, src },
              },
            })
          }
        />
        <Field label="Alt gambar hero">
          <input
            className={fieldClass}
            value={site.hero.image.alt}
            onChange={(e) =>
              setSite({
                ...site,
                hero: {
                  ...site.hero,
                  image: { ...site.hero.image, alt: e.target.value },
                },
              })
            }
          />
        </Field>
      </Section>

      <Section title="Tentang kami">
        <Field label="Judul">
          <input
            className={fieldClass}
            value={site.about.title}
            onChange={(e) =>
              setSite({ ...site, about: { ...site.about, title: e.target.value } })
            }
          />
        </Field>
        <Field label="Lead">
          <textarea
            className={`${fieldClass} min-h-20`}
            value={site.about.lead}
            onChange={(e) =>
              setSite({ ...site, about: { ...site.about, lead: e.target.value } })
            }
          />
        </Field>
        <Field label="Deskripsi">
          <textarea
            className={`${fieldClass} min-h-24`}
            value={site.about.description}
            onChange={(e) =>
              setSite({
                ...site,
                about: { ...site.about, description: e.target.value },
              })
            }
          />
        </Field>
      </Section>

      <Section title="Statistik tentang kami">
        {site.aboutValues.map((item, index) => (
          <div
            key={`about-stat-${index}`}
            className="grid gap-3 rounded-xl border border-ink/8 p-4"
          >
            <ListItemToolbar
              label={item.title}
              index={index}
              total={site.aboutValues.length}
              onMoveUp={() =>
                setSite({
                  ...site,
                  aboutValues: moveItem(site.aboutValues, index, -1),
                })
              }
              onMoveDown={() =>
                setSite({
                  ...site,
                  aboutValues: moveItem(site.aboutValues, index, 1),
                })
              }
              onRemove={() =>
                setSite({
                  ...site,
                  aboutValues: site.aboutValues.filter((_, i) => i !== index),
                })
              }
            />
            <Field label="Judul">
              <input
                className={fieldClass}
                value={item.title}
                onChange={(e) => {
                  const aboutValues = [...site.aboutValues];
                  aboutValues[index] = { ...item, title: e.target.value };
                  setSite({ ...site, aboutValues });
                }}
              />
            </Field>
            <Field label="Angka / stat">
              <input
                className={fieldClass}
                value={item.stat}
                onChange={(e) => {
                  const aboutValues = [...site.aboutValues];
                  aboutValues[index] = { ...item, stat: e.target.value };
                  setSite({ ...site, aboutValues });
                }}
              />
            </Field>
            <ImagePathField
              label="Ilustrasi"
              value={item.image}
              onChange={(image) => {
                const aboutValues = [...site.aboutValues];
                aboutValues[index] = { ...item, image };
                setSite({ ...site, aboutValues });
              }}
            />
          </div>
        ))}
        <AddListItemButton
          label="Tambah statistik"
          onClick={() =>
            setSite({
              ...site,
              aboutValues: [
                ...site.aboutValues,
                {
                  title: "Judul statistik",
                  stat: "0",
                  image: "/images/about/mitra.webp",
                },
              ],
            })
          }
        />
      </Section>

      <Section title="Proses (Our Process)">
        <Field label="Judul section">
          <input
            className={fieldClass}
            value={site.processSection.title}
            onChange={(e) =>
              setSite({
                ...site,
                processSection: {
                  ...site.processSection,
                  title: e.target.value,
                },
              })
            }
          />
        </Field>
        <Field label="Deskripsi section">
          <textarea
            className={`${fieldClass} min-h-20`}
            value={site.processSection.description}
            onChange={(e) =>
              setSite({
                ...site,
                processSection: {
                  ...site.processSection,
                  description: e.target.value,
                },
              })
            }
          />
        </Field>
        {site.processSteps.map((step, index) => (
          <div
            key={`process-${step.id}-${index}`}
            className="grid gap-3 rounded-xl border border-ink/8 p-4"
          >
            <ListItemToolbar
              label={step.title}
              index={index}
              total={site.processSteps.length}
              onMoveUp={() =>
                setSite({
                  ...site,
                  processSteps: moveItem(site.processSteps, index, -1),
                })
              }
              onMoveDown={() =>
                setSite({
                  ...site,
                  processSteps: moveItem(site.processSteps, index, 1),
                })
              }
              onRemove={() =>
                setSite({
                  ...site,
                  processSteps: site.processSteps.filter((_, i) => i !== index),
                })
              }
            />
            <Field label="ID (unik, tanpa spasi)">
              <input
                className={fieldClass}
                value={step.id}
                onChange={(e) => {
                  const processSteps = [...site.processSteps];
                  processSteps[index] = {
                    ...step,
                    id: e.target.value.trim().replace(/\s+/g, "-"),
                  };
                  setSite({ ...site, processSteps });
                }}
              />
            </Field>
            <Field label="Judul">
              <input
                className={fieldClass}
                value={step.title}
                onChange={(e) => {
                  const processSteps = [...site.processSteps];
                  processSteps[index] = { ...step, title: e.target.value };
                  setSite({ ...site, processSteps });
                }}
              />
            </Field>
            <Field label="Deskripsi">
              <textarea
                className={`${fieldClass} min-h-20`}
                value={step.description}
                onChange={(e) => {
                  const processSteps = [...site.processSteps];
                  processSteps[index] = {
                    ...step,
                    description: e.target.value,
                  };
                  setSite({ ...site, processSteps });
                }}
              />
            </Field>
            <ImagePathField
              label="Gambar langkah"
              value={step.image}
              onChange={(image) => {
                const processSteps = [...site.processSteps];
                processSteps[index] = { ...step, image };
                setSite({ ...site, processSteps });
              }}
            />
          </div>
        ))}
        <AddListItemButton
          label="Tambah langkah proses"
          onClick={() => {
            const ids = site.processSteps.map((s) => s.id);
            const id = uniqueId("step", ids);
            setSite({
              ...site,
              processSteps: [
                ...site.processSteps,
                {
                  id,
                  title: "Langkah baru",
                  description: "",
                  image: "/images/process/1.webp",
                },
              ],
            });
          }}
        />
      </Section>

      <Section title="Kemitraan">
        <Field label="Judul section">
          <input
            className={fieldClass}
            value={site.partnership.title}
            onChange={(e) =>
              setSite({
                ...site,
                partnership: { ...site.partnership, title: e.target.value },
              })
            }
          />
        </Field>
        <Field label="Deskripsi section">
          <textarea
            className={`${fieldClass} min-h-20`}
            value={site.partnership.description}
            onChange={(e) =>
              setSite({
                ...site,
                partnership: {
                  ...site.partnership,
                  description: e.target.value,
                },
              })
            }
          />
        </Field>
        {site.partnershipBenefits.map((benefit, index) => (
          <div
            key={`partner-${benefit.id}-${index}`}
            className="grid gap-3 rounded-xl border border-ink/8 p-4"
          >
            <ListItemToolbar
              label={benefit.title}
              index={index}
              total={site.partnershipBenefits.length}
              onMoveUp={() =>
                setSite({
                  ...site,
                  partnershipBenefits: moveItem(
                    site.partnershipBenefits,
                    index,
                    -1,
                  ),
                })
              }
              onMoveDown={() =>
                setSite({
                  ...site,
                  partnershipBenefits: moveItem(
                    site.partnershipBenefits,
                    index,
                    1,
                  ),
                })
              }
              onRemove={() =>
                setSite({
                  ...site,
                  partnershipBenefits: site.partnershipBenefits.filter(
                    (_, i) => i !== index,
                  ),
                })
              }
            />
            <Field label="ID (unik)">
              <input
                className={fieldClass}
                value={benefit.id}
                onChange={(e) => {
                  const partnershipBenefits = [...site.partnershipBenefits];
                  partnershipBenefits[index] = {
                    ...benefit,
                    id: e.target.value.trim().replace(/\s+/g, "-"),
                  };
                  setSite({ ...site, partnershipBenefits });
                }}
              />
            </Field>
            <Field label="Judul kartu">
              <input
                className={fieldClass}
                value={benefit.title}
                onChange={(e) => {
                  const partnershipBenefits = [...site.partnershipBenefits];
                  partnershipBenefits[index] = {
                    ...benefit,
                    title: e.target.value,
                  };
                  setSite({ ...site, partnershipBenefits });
                }}
              />
            </Field>
            <Field label="Deskripsi">
              <textarea
                className={`${fieldClass} min-h-20`}
                value={benefit.description}
                onChange={(e) => {
                  const partnershipBenefits = [...site.partnershipBenefits];
                  partnershipBenefits[index] = {
                    ...benefit,
                    description: e.target.value,
                  };
                  setSite({ ...site, partnershipBenefits });
                }}
              />
            </Field>
            <Field label="Alt gambar">
              <input
                className={fieldClass}
                value={benefit.imageAlt}
                onChange={(e) => {
                  const partnershipBenefits = [...site.partnershipBenefits];
                  partnershipBenefits[index] = {
                    ...benefit,
                    imageAlt: e.target.value,
                  };
                  setSite({ ...site, partnershipBenefits });
                }}
              />
            </Field>
            <ImagePathField
              label="Gambar kartu"
              value={benefit.image}
              onChange={(image) => {
                const partnershipBenefits = [...site.partnershipBenefits];
                partnershipBenefits[index] = { ...benefit, image };
                setSite({ ...site, partnershipBenefits });
              }}
            />
            <Field label="Kelas layout (Tailwind)">
              <input
                className={fieldClass}
                value={benefit.layout}
                onChange={(e) => {
                  const partnershipBenefits = [...site.partnershipBenefits];
                  partnershipBenefits[index] = {
                    ...benefit,
                    layout: e.target.value,
                  };
                  setSite({ ...site, partnershipBenefits });
                }}
              />
            </Field>
          </div>
        ))}
        <AddListItemButton
          label="Tambah kartu kemitraan"
          onClick={() => {
            const ids = site.partnershipBenefits.map((b) => b.id);
            const id = uniqueId("partner", ids);
            setSite({
              ...site,
              partnershipBenefits: [
                ...site.partnershipBenefits,
                {
                  id,
                  title: "Segmen mitra baru",
                  description: "",
                  image: "/images/partnership/2.webp",
                  imageAlt: "",
                  layout: "min-h-[18rem]",
                },
              ],
            });
          }}
        />
      </Section>

      <Section title="WhatsApp & lokasi">
        <Field label="Label tombol WA">
          <input
            className={fieldClass}
            value={site.whatsapp.label}
            onChange={(e) =>
              setSite({
                ...site,
                whatsapp: { ...site.whatsapp, label: e.target.value },
              })
            }
          />
        </Field>
        <Field label="Nomor (tampilan)">
          <input
            className={fieldClass}
            value={site.whatsapp.number}
            onChange={(e) =>
              setSite({
                ...site,
                whatsapp: { ...site.whatsapp, number: e.target.value },
              })
            }
          />
        </Field>
        <Field label="Link wa.me">
          <input
            className={fieldClass}
            value={site.whatsapp.href}
            onChange={(e) =>
              setSite({
                ...site,
                whatsapp: { ...site.whatsapp, href: e.target.value },
              })
            }
          />
        </Field>
        <Field label="Alamat lengkap">
          <textarea
            className={`${fieldClass} min-h-20`}
            value={site.location.formatted}
            onChange={(e) => {
              const formatted = e.target.value;
              setSite({
                ...site,
                location: {
                  ...site.location,
                  formatted,
                  streetAddress: formatted,
                },
                contactChannels: site.contactChannels.map((ch) =>
                  ch.label === "Alamat" ? { ...ch, value: formatted } : ch,
                ),
              });
            }}
          />
        </Field>
        <Field label="Link Google Maps">
          <input
            className={fieldClass}
            value={site.location.mapUrl}
            onChange={(e) =>
              setSite({
                ...site,
                location: { ...site.location, mapUrl: e.target.value },
                contactChannels: site.contactChannels.map((ch) =>
                  ch.label === "Alamat" ? { ...ch, href: e.target.value } : ch,
                ),
              })
            }
          />
        </Field>
        <Field label="URL embed peta (iframe)">
          <textarea
            className={`${fieldClass} min-h-20 font-mono text-xs`}
            value={site.location.mapEmbedUrl}
            onChange={(e) =>
              setSite({
                ...site,
                location: {
                  ...site.location,
                  mapEmbedUrl: e.target.value,
                },
              })
            }
          />
        </Field>
      </Section>

      <Section title="Kontak">
        {site.contactChannels.map((channel, index) => (
          <div
            key={channel.label}
            className="grid gap-3 rounded-xl border border-ink/8 p-4 sm:grid-cols-3"
          >
            <Field label="Label">
              <input className={fieldClass} value={channel.label} readOnly />
            </Field>
            <Field label="Nilai">
              <input
                className={fieldClass}
                value={channel.value}
                onChange={(e) => {
                  const next = [...site.contactChannels];
                  next[index] = { ...channel, value: e.target.value };
                  setSite({ ...site, contactChannels: next });
                }}
              />
            </Field>
            <Field label="Link (href)">
              <input
                className={fieldClass}
                value={channel.href}
                onChange={(e) => {
                  const next = [...site.contactChannels];
                  next[index] = { ...channel, href: e.target.value };
                  setSite({ ...site, contactChannels: next });
                }}
              />
            </Field>
          </div>
        ))}
      </Section>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={saveSite}
          disabled={siteSave === "saving"}
          className="rounded-2xl bg-primary px-6 py-3 text-sm font-medium text-cream hover:bg-ink disabled:opacity-60"
        >
          {siteSave === "saving" ? "Menyimpan…" : "Simpan konten situs"}
        </button>
        {siteSave === "saved" ? (
          <span className="text-sm text-primary">Tersimpan.</span>
        ) : null}
        {siteSave === "error" ? (
          <span className="text-sm text-red-700">Gagal menyimpan.</span>
        ) : null}
      </div>

      <Section title="Produk" description="Urutan kartu mengikuti daftar di bawah.">
        {products.map((product, index) => (
          <div
            key={`product-${product.id}-${index}`}
            className="grid gap-3 rounded-xl border border-ink/8 p-4"
          >
            <ListItemToolbar
              label={product.name}
              index={index}
              total={products.length}
              onMoveUp={() =>
                setProducts(moveItem(products, index, -1))
              }
              onMoveDown={() =>
                setProducts(moveItem(products, index, 1))
              }
              onRemove={() =>
                setProducts(products.filter((_, i) => i !== index))
              }
            />
            <Field label="ID produk (unik)">
              <input
                className={fieldClass}
                value={product.id}
                onChange={(e) => {
                  const next = [...products];
                  next[index] = {
                    ...product,
                    id: e.target.value.trim().replace(/\s+/g, "-"),
                  };
                  setProducts(next);
                }}
              />
            </Field>
            <Field label="Nama">
              <input
                className={fieldClass}
                value={product.name}
                onChange={(e) => {
                  const next = [...products];
                  next[index] = { ...product, name: e.target.value };
                  setProducts(next);
                }}
              />
            </Field>
            <Field label="Deskripsi singkat">
              <textarea
                className={`${fieldClass} min-h-16`}
                value={product.description}
                onChange={(e) => {
                  const next = [...products];
                  next[index] = { ...product, description: e.target.value };
                  setProducts(next);
                }}
              />
            </Field>
            <Field label="Detail (modal)">
              <textarea
                className={`${fieldClass} min-h-24`}
                value={product.details}
                onChange={(e) => {
                  const next = [...products];
                  next[index] = { ...product, details: e.target.value };
                  setProducts(next);
                }}
              />
            </Field>
            <Field label="Cocok untuk (pisahkan dengan koma)">
              <input
                className={fieldClass}
                value={product.suitableFor.join(", ")}
                onChange={(e) => {
                  const next = [...products];
                  next[index] = {
                    ...product,
                    suitableFor: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  };
                  setProducts(next);
                }}
              />
            </Field>
            <ImagePathField
              label="Gambar produk"
              value={product.image}
              onChange={(image) => {
                const next = [...products];
                next[index] = { ...product, image };
                setProducts(next);
              }}
            />
            <Field label="Kategori (opsional)">
              <input
                className={fieldClass}
                value={product.category ?? ""}
                onChange={(e) => {
                  const next = [...products];
                  const category = e.target.value.trim();
                  next[index] = {
                    ...product,
                    category: category || undefined,
                  };
                  setProducts(next);
                }}
              />
            </Field>
          </div>
        ))}
        <AddListItemButton
          label="Tambah produk"
          onClick={() => {
            const ids = products.map((p) => p.id);
            const id = uniqueId("produk", ids);
            setProducts([
              ...products,
              {
                id,
                name: "Produk baru",
                description: "",
                details: "",
                suitableFor: [],
                image: "/images/bahan/a.webp",
              },
            ]);
          }}
        />
      </Section>

      <div className="flex flex-wrap items-center gap-3 pb-12">
        <button
          type="button"
          onClick={saveProducts}
          disabled={productsSave === "saving"}
          className="rounded-2xl bg-primary px-6 py-3 text-sm font-medium text-cream hover:bg-ink disabled:opacity-60"
        >
          {productsSave === "saving" ? "Menyimpan…" : "Simpan produk"}
        </button>
        {productsSave === "saved" ? (
          <span className="text-sm text-primary">Tersimpan.</span>
        ) : null}
        {productsSave === "error" ? (
          <span className="text-sm text-red-700">Gagal menyimpan.</span>
        ) : null}
      </div>
    </div>
  );
}