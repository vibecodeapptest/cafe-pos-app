/** Indian veg / non-veg mark: green or red dot in a square outline. */
export default function VegDot({ veg }: { veg: boolean }) {
  return (
    <span role="img" aria-label={veg ? "Vegetarian" : "Non-vegetarian"} title={veg ? "Veg" : "Non-veg"}
      className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border-2 bg-white ${veg ? "border-leaf-600" : "border-tomato-600"}`}>
      <span className={`h-2 w-2 rounded-full ${veg ? "bg-leaf-600" : "bg-tomato-600"}`} />
    </span>
  );
}
