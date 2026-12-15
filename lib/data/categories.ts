import type { Category } from "@/lib/types";

export const categories: Category[] = [
  {
    id: "cat-vegetables",
    slug: "vegetables",
    name: "蔬菜水果",
    nameJa: "野菜",
    description: "新鲜蔬菜与时令水果",
    emoji: "🥬",
  },
  {
    id: "cat-bakery",
    slug: "bakery",
    name: "面包糕点",
    nameJa: "",
    description: "餐包、麻薯面包和糕点",
    emoji: "🥐",
  },
  {
    id: "cat-seafood",
    slug: "seafood",
    name: "海鲜与熟食",
    nameJa: "海鮮・惣菜",
    description: "鲜鱼虾贝、烤制熟食与即食美味",
    emoji: "🍤",
  },
  {
    id: "cat-frozen",
    slug: "frozen-food",
    name: "冷冻食品",
    nameJa: "冷凍食品",
    description: "水饺、包子、冷冻蔬菜",
    emoji: "🧊",
  },
  {
    id: "cat-snacks",
    slug: "snacks",
    name: "零食",
    nameJa: "お菓子",
    description: "饼干、糖果、坚果",
    emoji: "🍪",
  },
  {
    id: "cat-drinks",
    slug: "drinks",
    name: "水与饮料",
    nameJa: "飲料",
    description: "饮用水、茶饮、果汁、豆浆",
    emoji: "🥤",
  },
  {
    id: "cat-noodles",
    slug: "instant-noodles",
    name: "方便面与速食",
    nameJa: "インスタント麺",
    description: "方便面、速食河粉",
    emoji: "🍜",
  },
  {
    id: "cat-seasonings",
    slug: "seasonings",
    name: "调味料",
    nameJa: "調味料",
    description: "酱油、辣椒酱、香料",
    emoji: "🧂",
  },
  {
    id: "cat-pantry",
    slug: "pantry",
    name: "粮油干货",
    nameJa: "米・乾物",
    description: "大米、海苔和常备干货",
    emoji: "🌾",
  },
  {
    id: "cat-lifestyle",
    slug: "lifestyle",
    name: "生活好物",
    nameJa: "生活雑貨",
    description: "实用好物与可爱小物",
    emoji: "🧸",
  },
];

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}
