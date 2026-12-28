export const PRODUCT_COLOR_OPTIONS = [
  { value: "#6E2738", label: "زرشکی", name: "oxblood" },
  { value: "#8B6F47", label: "برنزی", name: "bronze" },
  { value: "#657568", label: "سبز زیتونی", name: "sage" },
  { value: "#52677A", label: "آبی سنگی", name: "slate" },
  { value: "#A45F4F", label: "سفالین", name: "terracotta" },
  { value: "#74677F", label: "بنفش دودی", name: "plum" },
] as const;

export const DEFAULT_PRODUCT_COLOR = "#8B6F47";
export const PRODUCT_COLOR_VALUES = PRODUCT_COLOR_OPTIONS.map((color) => color.value) as [
  "#6E2738", "#8B6F47", "#657568", "#52677A", "#A45F4F", "#74677F"
];

export function isProductColor(value: string): boolean {
  return PRODUCT_COLOR_VALUES.includes(value as (typeof PRODUCT_COLOR_VALUES)[number]);
}
