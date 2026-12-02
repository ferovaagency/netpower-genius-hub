import type { QuoteFields } from "@/lib/quoteMessage";

const input =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export default function QuoteFieldsForm({
  value,
  onChange,
}: {
  value: QuoteFields;
  onChange: (v: QuoteFields) => void;
}) {
  const set = (k: keyof QuoteFields) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [k]: e.target.value });
  return (
    <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
      <input className={input} inputMode="numeric" aria-label="Cantidad" placeholder="Cantidad" value={value.cantidad} onChange={set("cantidad")} maxLength={6} />
      <input className={input} aria-label="Ciudad" placeholder="Ciudad" value={value.ciudad} onChange={set("ciudad")} maxLength={60} />
      <input className={input} aria-label="Empresa" placeholder="Empresa" value={value.empresa} onChange={set("empresa")} maxLength={80} />
    </div>
  );
}
