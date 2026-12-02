import { useEffect, useState } from "react";
import { useStore } from "../../context/StoreContext";
import { isFirebaseConfigured } from "../../config/firebase";
import { saveSettings } from "../../services/settingsService";
import { resetDemoData } from "../../services/demoService";
import { Field, Input, Textarea } from "../../components/ui/Form";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import PageHeader from "../../features/admin/PageHeader";
import Card from "../../features/admin/Card";

export default function SettingsPage() {
  const { settings, products } = useStore();
  const [values, setValues] = useState(settings);
  const [newCategory, setNewCategory] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null); // { type, text }
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => setValues(settings), [settings]);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const dirty = JSON.stringify(values) !== JSON.stringify(settings);

  const addCategory = () => {
    const c = newCategory.trim();
    if (!c || values.categories.some((x) => x.toLowerCase() === c.toLowerCase())) return;
    setValues((v) => ({ ...v, categories: [...v.categories, c] }));
    setNewCategory("");
  };

  const removeCategory = (c) => setValues((v) => ({ ...v, categories: v.categories.filter((x) => x !== c) }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!values.storeName.trim()) {
      setStatus({ type: "error", text: "Store name can’t be empty." });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      await saveSettings({
        ...values,
        storeName: values.storeName.trim(),
        whatsapp: String(values.whatsapp || "").replace(/\D/g, ""),
        shippingFee: Number(values.shippingFee) || 0,
        freeShippingThreshold: Number(values.freeShippingThreshold) || 0,
      });
      setStatus({ type: "success", text: "Settings saved." });
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", text: "Could not save settings." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave}>
      <PageHeader
        title="Settings"
        description="Your store details, delivery and categories."
        actions={
          <>
            {dirty && (
              <Button variant="ghost" onClick={() => setValues(settings)}>
                Discard
              </Button>
            )}
            <Button type="submit" loading={saving} disabled={!dirty}>
              Save changes
            </Button>
          </>
        }
      />

      {status && (
        <p
          className={`mb-6 rounded-lg px-4 py-3 text-sm ${
            status.type === "success" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
          }`}
        >
          {status.text}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Store details">
          <div className="space-y-4">
            <Field label="Store name" htmlFor="s-name">
              <Input id="s-name" value={values.storeName} onChange={set("storeName")} />
            </Field>
            <Field label="Tagline" htmlFor="s-tag" hint="Shown in the footer.">
              <Input id="s-tag" value={values.tagline} onChange={set("tagline")} />
            </Field>
            <Field label="WhatsApp number" htmlFor="s-wa" hint="With country code, digits only — e.g. 923001234567.">
              <Input id="s-wa" inputMode="numeric" value={values.whatsapp} onChange={set("whatsapp")} placeholder="923001234567" />
            </Field>
            <Field label="Currency symbol" htmlFor="s-cur">
              <Input id="s-cur" value={values.currency} onChange={set("currency")} className="max-w-32" />
            </Field>
          </div>
        </Card>

        <div className="space-y-6">
          <Card title="Delivery">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={`Delivery fee (${values.currency})`} htmlFor="s-fee">
                <Input id="s-fee" type="number" min="0" value={values.shippingFee} onChange={set("shippingFee")} />
              </Field>
              <Field label={`Free delivery over (${values.currency})`} htmlFor="s-free" hint="0 = never free.">
                <Input id="s-free" type="number" min="0" value={values.freeShippingThreshold} onChange={set("freeShippingThreshold")} />
              </Field>
            </div>
          </Card>

          <Card title="Announcement bar">
            <Field htmlFor="s-ann" hint="Shown at the very top of the store. Leave empty to hide it.">
              <Textarea id="s-ann" rows={2} value={values.announcement} onChange={set("announcement")} />
            </Field>
          </Card>
        </div>

        <Card title="Categories" className="lg:col-span-2">
          <div className="flex flex-wrap gap-2">
            {values.categories.map((c) => {
              const count = products.filter((p) => p.category === c).length;
              return (
                <span key={c} className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 py-1 pl-3 pr-1.5 text-sm">
                  {c}
                  <span className="text-xs text-stone-400">{count}</span>
                  <button
                    type="button"
                    onClick={() => removeCategory(c)}
                    className="grid h-5 w-5 place-items-center rounded-full text-stone-400 hover:bg-stone-200 hover:text-ink"
                    aria-label={`Remove ${c}`}
                  >
                    <Icon name="x" className="h-3 w-3" />
                  </button>
                </span>
              );
            })}
          </div>
          <div className="mt-4 flex max-w-sm gap-2">
            <Input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCategory();
                }
              }}
            />
            <Button variant="secondary" onClick={addCategory} disabled={!newCategory.trim()}>
              Add
            </Button>
          </div>
          <p className="mt-2 text-xs text-stone-500">Removing a category doesn’t delete its products — edit them to move them.</p>
        </Card>

        {!isFirebaseConfigured && (
          <Card title="Demo data" className="lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-stone-600">Restore the sample products, orders and settings in this browser.</p>
              {confirmReset ? (
                <div className="flex gap-2">
                  <Button
                    variant="danger"
                    onClick={() => {
                      resetDemoData();
                      setConfirmReset(false);
                      setStatus({ type: "success", text: "Demo data restored." });
                    }}
                  >
                    Yes, reset everything
                  </Button>
                  <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button variant="secondary" onClick={() => setConfirmReset(true)}>
                  <Icon name="refresh" className="h-4 w-4" /> Reset demo data
                </Button>
              )}
            </div>
          </Card>
        )}
      </div>
    </form>
  );
}
