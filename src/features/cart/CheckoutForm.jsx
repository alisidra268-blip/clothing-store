import { useState } from "react";
import { Field, Input, Textarea } from "../../components/ui/Form";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";

const EMPTY = { name: "", phone: "", city: "", address: "", note: "" };

function validate(v) {
  const errors = {};
  if (!v.name.trim()) errors.name = "Please enter your name.";
  if (v.phone.replace(/\D/g, "").length < 10) errors.phone = "Please enter a valid phone number.";
  if (!v.city.trim()) errors.city = "Please enter your city.";
  if (v.address.trim().length < 6) errors.address = "Please enter your full address.";
  return errors;
}

export default function CheckoutForm({ onSubmit, submitting, error }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    const { note, ...customer } = values;
    onSubmit({ customer: Object.fromEntries(Object.entries(customer).map(([k, v]) => [k, v.trim()])), note: note.trim() });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="name" error={errors.name}>
          <Input id="name" value={values.name} onChange={set("name")} autoComplete="name" />
        </Field>
        <Field label="Phone" htmlFor="phone" error={errors.phone}>
          <Input id="phone" type="tel" value={values.phone} onChange={set("phone")} autoComplete="tel" placeholder="03xx xxxxxxx" />
        </Field>
      </div>
      <Field label="City" htmlFor="city" error={errors.city}>
        <Input id="city" value={values.city} onChange={set("city")} autoComplete="address-level2" />
      </Field>
      <Field label="Address" htmlFor="address" error={errors.address}>
        <Textarea id="address" rows={2} value={values.address} onChange={set("address")} autoComplete="street-address" />
      </Field>
      <Field label="Order note (optional)" htmlFor="note">
        <Textarea id="note" rows={2} value={values.note} onChange={set("note")} />
      </Field>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <Button type="submit" size="lg" className="w-full" loading={submitting}>
        {!submitting && <Icon name="check" className="h-4 w-4" />}
        Place order · Cash on delivery
      </Button>
      <p className="text-center text-xs text-stone-500">You’ll confirm the order with us on WhatsApp next.</p>
    </form>
  );
}
