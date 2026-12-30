import { redirect } from "next/navigation";
import { getOwnerCafe } from "@/lib/owner";
import { addMenuItem, updateMenuItem, toggleItem, deleteItem, seedTemplate, importMenu } from "../../actions";
import SubmitButton from "@/components/SubmitButton";
import VegDot from "@/components/VegDot";
import CategoryChips from "@/components/CategoryChips";
import { money } from "@/lib/cafe";

export default async function MenuPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const p = await searchParams;
  const { s, user, cafe } = await getOwnerCafe();
  if (!user) redirect("/login");
  if (!cafe) redirect("/dashboard");
  const { data: items } = await s.from("menu_items").select("*").eq("cafe_id", cafe.id).order("category").order("name");
  const cats = [...new Set((items || []).map((i: any) => i.category))];

  return (
    <div className="space-y-5">
      {p.message && <p className="alert-ok">✓ {p.message}</p>}
      {p.error && <p className="alert-err">{p.error}</p>}
      <div>
        <h1 className="text-3xl font-black tracking-tight">Menu builder</h1>
        <p className="mt-1 text-sm font-semibold text-slate-500">{cafe.name} · {items?.length || 0} items</p>
      </div>

      <section className="card">
        <form action={seedTemplate}>
          <SubmitButton className="btn-ghost" pendingText="Adding template…">🏖️ Add Goa café template menu</SubmitButton>
        </form>
        <form action={importMenu} className="mt-6 space-y-3">
          <label className="label !text-base" htmlFor="menu_text">📋 Paste your menu — one item per line</label>
          <textarea id="menu_text" name="menu_text" rows={7} placeholder={"Drinks\nMasala Chai - 60\nCold Coffee - 149\nMains\nChicken Xacuti with Rice - 329\nFish Thali - 349\nVeg Biryani - 229"} className="input" />
          <p className="text-sm font-semibold text-slate-500">Paste your full menu — category headings (Drinks, Mains…) and veg/non-veg (chicken, fish, egg, prawn, mutton…) are auto-detected. Leave category blank to auto-detect, or type one to use it for all items without a heading.</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input name="category" placeholder="Category (optional — auto-detect if blank)" className="input" aria-label="Category for imported items" />
            <SubmitButton className="btn shrink-0" pendingText="Importing…">Import menu</SubmitButton>
          </div>
        </form>
        <form action={addMenuItem} className="mt-6 grid gap-3 border-t-2 border-dashed border-brand-100 pt-6 sm:grid-cols-2">
          <input name="name" required placeholder="Item name" className="input" aria-label="Item name" />
          <input name="price" required type="number" step="0.01" min="0" placeholder="Price ₹" className="input" aria-label="Price" />
          <input name="category" placeholder="Category e.g. Drinks" className="input" aria-label="Category" />
          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-brand-100 bg-white px-4 py-3 text-sm font-extrabold">
            <input type="checkbox" name="is_veg" defaultChecked className="h-5 w-5 accent-[#128C3E]" /> <VegDot veg /> Veg
          </label>
          <SubmitButton className="btn-green sm:col-span-2" pendingText="Adding…">+ Add item</SubmitButton>
        </form>
      </section>

      <CategoryChips cats={cats} />

      {(items || []).length ? cats.map((cat) => (
        <section key={cat} id={`cat-${cat}`} className="card scroll-mt-24 !p-0 overflow-hidden">
          <h2 className="bg-cream px-5 py-3.5 text-sm font-black uppercase tracking-widest text-slate-500">{cat}</h2>
          <ul className="divide-y divide-brand-50 px-5">
            {(items || []).filter((i: any) => i.category === cat).map((i: any) => (
              <li key={i.id} className={`py-4 ${i.available ? "" : "opacity-50"}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-3">
                  <VegDot veg={!!i.is_veg} />
                  <span>
                    <span className="block font-extrabold">{i.name}</span>
                    <span className="text-sm font-bold text-slate-500">{money(Number(i.price), cafe.currency)}</span>
                    <span className={`pill ml-2 ${i.available ? "bg-leaf-50 text-leaf-700" : "bg-slate-100 text-slate-500"}`}>{i.available ? "Available" : "Hidden"}</span>
                  </span>
                </span>
                <span className="flex gap-2">
                  <form action={toggleItem}>
                    <input type="hidden" name="id" value={i.id} />
                    <input type="hidden" name="available" value={String(i.available)} />
                    <SubmitButton className="btn-ghost !min-h-[48px] !px-4 text-sm" pendingText="Saving…">{i.available ? "Hide" : "Show"}</SubmitButton>
                  </form>
                  <form action={deleteItem}>
                    <input type="hidden" name="id" value={i.id} />
                    <SubmitButton className="btn-ghost !min-h-[48px] !px-4 text-sm !text-tomato-600 hover:!border-tomato-500" pendingText="Deleting…">Delete</SubmitButton>
                  </form>
                </span>
                </div>
                <details className="mt-2">
                  <summary className="inline-flex min-h-[48px] cursor-pointer items-center rounded-full px-3 text-sm font-extrabold text-brand-700 underline-offset-2 hover:underline">✏️ Edit item</summary>
                  <form action={updateMenuItem} className="mt-2 grid gap-3 rounded-3xl bg-cream p-4 sm:grid-cols-2">
                    <input type="hidden" name="id" value={i.id} />
                    <input name="name" required defaultValue={i.name} placeholder="Item name" className="input" aria-label={`Edit name for ${i.name}`} />
                    <input name="price" required type="number" step="0.01" min="0" defaultValue={Number(i.price)} placeholder="Price ₹" className="input" aria-label={`Edit price for ${i.name}`} />
                    <input name="category" defaultValue={i.category} placeholder="Category e.g. Drinks" className="input" aria-label={`Edit category for ${i.name}`} />
                    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-brand-100 bg-white px-4 py-3 text-sm font-extrabold">
                      <input type="checkbox" name="is_veg" defaultChecked={!!i.is_veg} className="h-5 w-5 accent-[#128C3E]" /> <VegDot veg /> Veg
                    </label>
                    <SubmitButton className="btn sm:col-span-2" pendingText="Saving…">Save changes</SubmitButton>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )) : <p className="card text-sm font-semibold text-slate-500">No items yet — add the template or your first item above.</p>}
    </div>
  );
}
