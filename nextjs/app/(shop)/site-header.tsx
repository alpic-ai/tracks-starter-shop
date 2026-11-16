import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { readCart } from "@/lib/cart";
import { prisma } from "@/lib/db";

export function SiteHeader() {
  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Bean &amp; Leaf
        </Link>
        <nav className="flex flex-1 flex-wrap gap-5 text-sm text-stone-600">
          <Suspense>
            <CategoryLinks />
          </Suspense>
        </nav>
        <Suspense fallback={<CartLink count={0} />}>
          <CartCount />
        </Suspense>
      </div>
    </header>
  );
}

async function CategoryLinks() {
  await connection();
  const categories = await prisma.category.findMany({ orderBy: { id: "asc" } });
  return categories.map((category) => (
    <Link key={category.id} href={`/?category=${category.slug}`} className="hover:text-stone-900">
      {category.name}
    </Link>
  ));
}

async function CartCount() {
  const cart = await readCart();
  return <CartLink count={cart.lines.reduce((sum, line) => sum + line.quantity, 0)} />;
}

function CartLink({ count }: { count: number }) {
  return (
    <Link href="/cart" className="button-secondary">
      Cart ({count})
    </Link>
  );
}
