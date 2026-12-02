import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { addSampleProducts, deleteProduct, saveProduct } from "../../services/productService";
import { LOW_STOCK_LIMIT } from "../../config/site";
import { isOnSale } from "../../utils/format";
import { Input, Select } from "../../components/ui/Form";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import ProductImage from "../../components/shared/ProductImage";
import PriceTag from "../../components/shared/PriceTag";
import PageHeader from "../../features/admin/PageHeader";
import ProductForm from "../../features/admin/ProductForm";

function StockBadge({ stock }) {
  const n = Number(stock) || 0;
  if (n <= 0) return <Badge tone="red">Out of stock</Badge>;
  if (n <= LOW_STOCK_LIMIT) return <Badge tone="amber">{n} · Low</Badge>;
  return <Badge tone="green">{n} in stock</Badge>;
}

export default function ProductsPage() {
  const { products, settings } = useStore();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | product
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Allow deep link: /admin/products?new=1
  useEffect(() => {
    if (params.get("new") === "1") {
      setEditing("new");
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const list = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter(
      (p) => (!category || p.category === category) && (!term || p.name.toLowerCase().includes(term))
    );
  }, [products, search, category]);

  const closeForm = () => {
    setEditing(null);
    setError("");
  };

  const handleSave = async (data) => {
    setSaving(true);
    setError("");
    try {
      await saveProduct(data);
      closeForm();
    } catch (err) {
      console.error(err);
      setError(err.message || "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleSamples = async () => {
    setSaving(true);
    setError("");
    try {
      await addSampleProducts();
    } catch (err) {
      console.error(err);
      setError("Could not add sample products.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await deleteProduct(deleting.id);
      setDeleting(null);
    } catch (err) {
      console.error(err);
      setError("Could not delete product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Products"
        description={`${products.length} products in your catalogue`}
        actions={
          <Button onClick={() => setEditing("new")}>
            <Icon name="plus" className="h-4 w-4" /> Add product
          </Button>
        }
      />

      <div className="rounded-2xl border border-stone-200 bg-white">
        <div className="flex flex-wrap gap-3 border-b border-stone-100 p-4">
          <div className="relative min-w-0 flex-1 basis-56">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" className="pl-9" />
          </div>
          <div className="w-44">
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All categories</option>
              {settings.categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </div>
        </div>

        {list.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="text-left text-xs text-stone-500">
                <tr className="border-b border-stone-100">
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium">Price</th>
                  <th className="px-5 py-3 font-medium">Stock</th>
                  <th className="px-5 py-3 font-medium">Sizes</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {list.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <ProductImage src={p.images?.[0]} name={p.name} tone={p.tone} className="h-14 w-11 shrink-0" rounded="rounded-md" />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{p.name}</p>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            <span className="text-xs text-stone-500">{p.category}</span>
                            {p.featured && <Badge tone="dark">Featured</Badge>}
                            {isOnSale(p) && <Badge tone="brand">Sale</Badge>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <PriceTag product={p} />
                    </td>
                    <td className="px-5 py-3">
                      <StockBadge stock={p.stock} />
                    </td>
                    <td className="px-5 py-3 text-xs text-stone-600">{p.sizes?.join(", ") || "—"}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}>
                          <Icon name="edit" className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="hover:bg-red-50 hover:text-red-600"
                          onClick={() => setDeleting(p)}
                          aria-label={`Delete ${p.name}`}
                        >
                          <Icon name="trash" className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon="box"
            title={products.length ? "No matching products" : "No products yet"}
            description={products.length ? "Try a different search or category." : "Add your first product to start selling."}
            action={
              !products.length && (
                <div className="flex flex-wrap justify-center gap-2">
                  <Button onClick={() => setEditing("new")}>Add product</Button>
                  <Button variant="secondary" loading={saving} onClick={handleSamples}>
                    Add sample products
                  </Button>
                </div>
              )
            }
          />
        )}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={closeForm}
        title={editing === "new" ? "Add product" : "Edit product"}
        size="lg"
      >
        {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {editing && (
          <ProductForm
            key={editing === "new" ? "new" : editing.id}
            product={editing === "new" ? null : editing}
            onSubmit={handleSave}
            onCancel={closeForm}
            saving={saving}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete product?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={saving}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-stone-600">
          <strong className="text-ink">{deleting?.name}</strong> will be removed from your store. This can’t be undone.
        </p>
      </Modal>
    </>
  );
}
