import { Suspense } from "react";
import ShopClient from "@/components/ShopClient";
import { fetchProducts } from "@/lib/api";

export const metadata = {
  title: "Shop | RomeIT",
  description: "Browse refurbished MacBooks, HP Omen and Lenovo Legion laptops with 6-month warranty.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const { products, live } = await fetchProducts();
  return (
    <Suspense>
      <ShopClient products={products} live={live} />
    </Suspense>
  );
}
