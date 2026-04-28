"use client";

import { useMemo, useState } from "react";
import { Check, CreditCard, Loader2, Phone, UserRound } from "lucide-react";
import type { PublicPlan } from "@/lib/default-plans";
import { formatCurrency } from "@/lib/format";

type RegistrationFormProps = {
  plans: PublicPlan[];
};

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  rut: string;
  message: string;
};

const initialForm: FormState = {
  fullName: "",
  email: "",
  phone: "",
  rut: "",
  message: ""
};

export function RegistrationForm({ plans }: RegistrationFormProps) {
  const [selectedPlan, setSelectedPlan] = useState(plans[0]?.slug ?? "");
  const [form, setForm] = useState<FormState>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedPlanData = useMemo(
    () => plans.find((plan) => plan.slug === selectedPlan) ?? plans[0],
    [plans, selectedPlan]
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/inscripciones", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          planSlug: selectedPlan,
          ...form
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudo iniciar la inscripcion.");
      }

      window.location.assign(payload.redirectUrl);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "No se pudo iniciar la inscripcion.");
      setIsSubmitting(false);
    }
  }

  return (
    <div id="inscripcion" className="registration-layout">
      <div className="plan-list" role="radiogroup" aria-label="Planes de entrenamiento">
        {plans.map((plan) => {
          const isSelected = selectedPlan === plan.slug;

          return (
            <button
              className={`plan-card ${isSelected ? "selected" : ""}`}
              type="button"
              role="radio"
              aria-checked={isSelected}
              key={plan.slug}
              onClick={() => setSelectedPlan(plan.slug)}
            >
              <span className="plan-topline">
                <span>{plan.name}</span>
                {plan.highlighted ? <strong>Mas elegido</strong> : null}
              </span>
              <span className="plan-price">{formatCurrency(plan.price, plan.currency)}</span>
              <span className="plan-period">
                {plan.sessionsPerWeek} clases por semana / {plan.billingPeriod}
              </span>
              <span className="plan-description">{plan.description}</span>
              <span className="feature-list">
                {plan.features.map((feature) => (
                  <span key={feature}>
                    <Check aria-hidden="true" size={15} />
                    {feature}
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <form className="signup-panel" onSubmit={handleSubmit}>
        <div className="form-heading">
          <UserRound aria-hidden="true" />
          <div>
            <p className="eyebrow">Inscripcion</p>
            <h3>{selectedPlanData ? `Plan ${selectedPlanData.name}` : "Selecciona un plan"}</h3>
          </div>
        </div>

        <label>
          Nombre completo
          <input
            name="fullName"
            required
            minLength={3}
            value={form.fullName}
            onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
            placeholder="Nombre y apellido"
          />
        </label>

        <div className="field-row">
          <label>
            Email
            <input
              name="email"
              type="email"
              required
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              placeholder="correo@dominio.cl"
            />
          </label>
          <label>
            Telefono
            <input
              name="phone"
              required
              minLength={8}
              value={form.phone}
              onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
              placeholder="+56 9 1234 5678"
            />
          </label>
        </div>

        <label>
          RUT
          <input
            name="rut"
            value={form.rut}
            onChange={(event) => setForm((current) => ({ ...current, rut: event.target.value }))}
            placeholder="12.345.678-9"
          />
        </label>

        <label>
          Comentarios
          <textarea
            name="message"
            rows={4}
            value={form.message}
            onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
            placeholder="Edad, nivel o disponibilidad horaria"
          />
        </label>

        {error ? <p className="form-error">{error}</p> : null}

        <button className="pay-button" type="submit" disabled={isSubmitting || !selectedPlan}>
          {isSubmitting ? <Loader2 className="spin" aria-hidden="true" size={18} /> : <CreditCard aria-hidden="true" size={18} />}
          Continuar a pago Flow
        </button>

        <p className="payment-note">
          <Phone aria-hidden="true" size={16} />
          Te contactaremos cuando el pago quede confirmado.
        </p>
      </form>
    </div>
  );
}
