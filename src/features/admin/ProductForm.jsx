import { useRef, useState } from "react";
import { useStore } from "../../context/StoreContext";
import { PRODUCT_TONES, SIZES } from "../../config/site";
import { compressImage } from "../../utils/image";
import { cn } from "../../utils/format";
import { Checkbox, Field, Input, Select, Textarea } from "../../components/ui/Form";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import ProductImage from "../../components/shared/ProductImage";

const MAX_IMAGES = 4;

function toForm(product, categories) {
  return {
    name: product?.name || "",
    category: product?.category || categories[0] || "",
    price: product?.price ?? "",
    salePrice: product?.salePrice ?? "",
    stock: product?.stock ?? "",
    sizes: product?.sizes || [],
    description: product?.description || "",
    images: product?.images || [],
    featured: Boolean(product?.featured),
  };
}

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = "Name is required.";
  if (!v.category) e.category = "Choose a category.";
  if (!(Number(v.price) > 0)) e.price = "Enter a price above 0.";
  if (v.salePrice !== "" && Number(v.salePrice) >= Number(v.price)) e.salePrice = "Sale price must be lower than price.";
  if (v.stock === "" || Number(v.stock) < 0) e.stock = "Enter stock (0 or more).";
  return e;
}

export default function ProductForm({ product, onSubmit, onCancel, saving }) {
  const { settings } = useStore();
  const [values, setValues] = useState(() => toForm(product, settings.categories));
  const [errors, setErrors] = useState({});
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState("");
  const fileRef = useRef(null);

  const categories = values.category && !settings.categories.includes(values.category)
    ? [...settings.categories, values.category]
    : settings.categories;

  const set = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const toggleSize = (s) =>
    set("sizes", values.sizes.includes(s) ? values.sizes.filter((x) => x !== s) : SIZES.filter((x) => x === s || values.sizes.includes(x)));

  const addImages = (urls) => {
    setValues((v) => ({ ...v, images: [...v.images, ...urls].slice(0, MAX_IMAGES) }));
  };

  const addUrl = () => {
    const url = imageUrl.trim();
    if (!/^https?:\/\//i.test(url)) {
      setImageError("Enter a full image URL starting with http(s)://");
      return;
    }
    addImages([url]);
    setImageUrl("");
    setImageError("");
  };

  const handleFiles = async (files) => {
    setUploading(true);
    setImageError("");
    try {
      const room = MAX_IMAGES - values.images.length;
      const urls = await Promise.all([...files].slice(0, room).map((f) => compressImage(f)));
      addImages(urls);
    } catch (err) {
      setImageError(err.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    onSubmit({
      ...(product?.id ? { id: product.id } : {}),
      name: values.name.trim(),
      category: values.category,
      price: Number(values.price),
      salePrice: values.salePrice === "" ? null : Number(values.salePrice),
      stock: Math.floor(Number(values.stock)),
      sizes: values.sizes,
      description: values.description.trim(),
      images: values.images,
      featured: values.featured,
      tone: product?.tone || PRODUCT_TONES[Math.floor(Math.random() * PRODUCT_TONES.length)],
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field label="Product name" htmlFor="p-name" error={errors.name}>
        <Input id="p-name" value={values.name} onChange={(e) => set("name", e.target.value)} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" htmlFor="p-cat" error={errors.category}>
          <Select id="p-cat" value={values.category} onChange={(e) => set("category", e.target.value)}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
        <Field label="Stock" htmlFor="p-stock" error={errors.stock}>
          <Input id="p-stock" type="number" min="0" value={values.stock} onChange={(e) => set("stock", e.target.value)} />
        </Field>
        <Field label={`Price (${settings.currency})`} htmlFor="p-price" error={errors.price}>
          <Input id="p-price" type="number" min="0" value={values.price} onChange={(e) => set("price", e.target.value)} />
        </Field>
        <Field label={`Sale price (${settings.currency})`} htmlFor="p-sale" error={errors.salePrice} hint="Leave empty if not on sale.">
          <Input id="p-sale" type="number" min="0" value={values.salePrice} onChange={(e) => set("salePrice", e.target.value)} />
        </Field>
      </div>

      <Field label="Sizes">
        <div className="flex flex-wrap gap-2">
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggleSize(s)}
              className={cn(
                "h-9 min-w-11 rounded-lg border px-3 text-sm transition-colors",
                values.sizes.includes(s) ? "border-ink bg-ink text-white" : "border-stone-300 bg-white hover:border-stone-400"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Description" htmlFor="p-desc">
        <Textarea id="p-desc" rows={3} value={values.description} onChange={(e) => set("description", e.target.value)} />
      </Field>

      <Field label={`Images (${values.images.length}/${MAX_IMAGES})`} error={imageError} hint="First image is the cover. Uploads are resized automatically.">
        <div className="grid grid-cols-4 gap-3">
          {values.images.map((src, i) => (
            <div key={src.slice(-40) + i} className="group relative">
              <ProductImage src={src} name={values.name} className="aspect-[3/4]" rounded="rounded-lg" />
              <button
                type="button"
                onClick={() => set("images", values.images.filter((_, j) => j !== i))}
                className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/90 text-stone-700 shadow hover:text-red-600"
                aria-label="Remove image"
              >
                <Icon name="x" className="h-3.5 w-3.5" />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1 left-1 rounded bg-ink/80 px-1.5 py-0.5 text-[10px] text-white">Cover</span>
              )}
            </div>
          ))}
          {values.images.length < MAX_IMAGES && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-stone-300 text-xs text-stone-500 hover:border-stone-400 hover:text-ink"
            >
              <Icon name={uploading ? "refresh" : "upload"} className={cn("h-5 w-5", uploading && "animate-spin")} />
              Upload
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => handleFiles(e.target.files)} />
        {values.images.length < MAX_IMAGES && (
          <div className="mt-3 flex gap-2">
            <Input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="…or paste an image URL"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addUrl();
                }
              }}
            />
            <Button variant="secondary" onClick={addUrl} disabled={!imageUrl.trim()}>
              Add
            </Button>
          </div>
        )}
      </Field>

      <Checkbox
        label="Feature this product on the home page"
        checked={values.featured}
        onChange={(e) => set("featured", e.target.checked)}
      />

      <div className="flex justify-end gap-2 border-t border-stone-100 pt-5">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {product ? "Save changes" : "Add product"}
        </Button>
      </div>
    </form>
  );
}
