import { defaultPlans, type PublicPlan } from "./default-plans";
import { prisma } from "./prisma";

export function defaultPublicPlans(): PublicPlan[] {
  return defaultPlans.map((plan) => ({
    ...plan,
    id: plan.slug,
    features: [...plan.features]
  }));
}

export async function ensureDefaultPlans() {
  for (const plan of defaultPlans) {
    await prisma.plan.upsert({
      where: { slug: plan.slug },
      update: plan,
      create: plan
    });
  }
}

export async function getActivePlans(): Promise<PublicPlan[]> {
  try {
    const plans = await prisma.plan.findMany({
      where: { active: true },
      orderBy: [{ highlighted: "desc" }, { price: "asc" }]
    });

    if (plans.length === 0) {
      return defaultPublicPlans();
    }

    return plans;
  } catch {
    return defaultPublicPlans();
  }
}
