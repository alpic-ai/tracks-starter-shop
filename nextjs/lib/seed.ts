import type { OrderStatus } from "@/app/generated/prisma/client";
import data from "@/seed.json";
import { prisma } from "@/lib/db";
import { parseOrderNumber } from "@/lib/order-number";

export async function seed() {
  await prisma.$transaction([
    prisma.email.deleteMany(),
    prisma.orderLine.deleteMany(),
    prisma.order.deleteMany(),
    prisma.discountCode.deleteMany(),
    prisma.product.deleteMany(),
    prisma.category.deleteMany(),
  ]);

  await prisma.category.createMany({ data: data.categories });
  const categories = await prisma.category.findMany();
  await prisma.product.createMany({
    data: data.products.map(({ category, ...product }) => ({
      ...product,
      categoryId: categories.find((candidate) => candidate.slug === category)!.id,
    })),
  });
  const products = await prisma.product.findMany();
  await prisma.discountCode.createMany({ data: data.discountCodes });

  for (const { number, address, lines, createdAt, ...order } of data.orders) {
    await prisma.order.create({
      data: {
        ...order,
        status: order.status as OrderStatus,
        number: parseOrderNumber(number)!,
        addressLine: address.line,
        city: address.city,
        postalCode: address.postalCode,
        country: address.country,
        createdAt: new Date(createdAt),
        lines: {
          create: lines.map(({ product, ...line }) => ({
            ...line,
            productId: products.find((candidate) => candidate.slug === product)!.id,
          })),
        },
      },
    });
  }

  await prisma.email.createMany({
    data: data.emails.map((email) => ({ ...email, createdAt: new Date(email.createdAt) })),
  });
}
