export function translateCategory(name?: string | null): string {
  if (!name) return "سایر";
  const categories: Record<string, string> = {
    Electronics: "کالای دیجیتال",
    Fashion: "مد و پوشاک",
    "Home & Living": "خانه و آشپزخانه",
    "Sports & Outdoors": "ورزش و فضای باز",
    Books: "کتاب",
    Other: "سایر"
  };
  return categories[name] ?? name;
}
