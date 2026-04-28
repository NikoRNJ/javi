export type PlanSeed = {
  slug: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billingPeriod: string;
  sessionsPerWeek: number;
  features: string[];
  highlighted: boolean;
  active: boolean;
};

export type PublicPlan = PlanSeed & {
  id: string;
};

export const defaultPlans: PlanSeed[] = [
  {
    slug: "inicial",
    name: "Inicial",
    description: "Para niñas, niños y jóvenes que comienzan en gimnasia formativa.",
    price: 28000,
    currency: "CLP",
    billingPeriod: "mensual",
    sessionsPerWeek: 2,
    features: ["2 clases por semana", "Evaluacion tecnica inicial", "Grupo por edad y nivel"],
    highlighted: false,
    active: true
  },
  {
    slug: "progresion",
    name: "Progresion",
    description: "Entrenamiento constante para mejorar fuerza, flexibilidad y tecnica.",
    price: 42000,
    currency: "CLP",
    billingPeriod: "mensual",
    sessionsPerWeek: 3,
    features: ["3 clases por semana", "Seguimiento mensual", "Preparacion para muestras internas"],
    highlighted: true,
    active: true
  },
  {
    slug: "competitivo",
    name: "Competitivo",
    description: "Programa avanzado para gimnastas con foco en competencias.",
    price: 68000,
    currency: "CLP",
    billingPeriod: "mensual",
    sessionsPerWeek: 5,
    features: ["5 entrenamientos por semana", "Plan tecnico individual", "Acompanamiento competitivo"],
    highlighted: false,
    active: true
  }
];
