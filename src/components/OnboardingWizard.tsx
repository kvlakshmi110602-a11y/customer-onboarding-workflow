import React, { useState } from "react";
import type { FieldErrors, OnboardingStep, OnboardingValues } from "../types";

const STEPS: { key: OnboardingStep; label: string }[] = [
  { key: "personal", label: "Personal" },
  { key: "contact", label: "Contact" },
  { key: "coverage", label: "Coverage" },
  { key: "review", label: "Review" },
];

const empty: OnboardingValues = {
  firstName: "", lastName: "", dateOfBirth: "", email: "", phone: "",
  zipCode: "", contactPreference: "", coverageType: "", coverageAmount: "",
  beneficiaryName: "", consent: false,
};

/**
 * Accessible multi-step wizard. Each step is validated by the REST API
 * (POST /api/validate-step) before advancing; errors render in a summary
 * (role="alert") and inline via aria-describedby. Sample data only.
 */
export function OnboardingWizard() {
  const [stepIndex, setStepIndex] = useState(0);
  const [values, setValues] = useState<OnboardingValues>(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [result, setResult] = useState("");
  const step = STEPS[stepIndex];

  const set = (name: keyof OnboardingValues) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setValues((v) => ({ ...v, [name]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/validate-step", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: step.key, values }),
    });
    const data = await res.json();
    if (!data.valid) return setErrors(data.errors);
    setErrors({});
    if (stepIndex < STEPS.length - 1) return setStepIndex(stepIndex + 1);
    const submit = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const out = await submit.json();
    setResult(out.ok ? `Submitted. Sample application ID: ${out.application.id}` : "Please review the highlighted fields.");
    if (!out.ok) setErrors(out.errors);
  }

  const field = (name: keyof OnboardingValues, label: string, type = "text") => (
    <div key={name}>
      <label htmlFor={name}>{label}</label>
      <input id={name} type={type} value={String(values[name])} onChange={set(name)}
        aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `err-${name}` : undefined} />
      {errors[name] && <p id={`err-${name}`} role="alert">{errors[name]}</p>}
    </div>
  );

  return (
    <main>
      <h1>Customer Onboarding Workflow</h1>
      <p>Sample data only — use fictional details.</p>
      <ol aria-label="Onboarding progress">
        {STEPS.map((s, i) => (
          <li key={s.key} aria-current={i === stepIndex ? "step" : undefined}>{i + 1}. {s.label}</li>
        ))}
      </ol>
      <progress max={100} value={((stepIndex + 1) / STEPS.length) * 100} aria-label="Completion progress" />
      {Object.keys(errors).length > 0 && (
        <div role="alert"><strong>Please fix:</strong>
          <ul>{Object.values(errors).map((msg) => <li key={msg}>{msg}</li>)}</ul>
        </div>
      )}
      <form onSubmit={onSubmit} noValidate>
        <h2>{step.label}</h2>
        {step.key === "personal" && <>{field("firstName", "First name")}{field("lastName", "Last name")}{field("dateOfBirth", "Date of birth", "date")}</>}
        {step.key === "contact" && <>{field("email", "Email", "email")}{field("phone", "Phone", "tel")}{field("zipCode", "ZIP code")}</>}
        {step.key === "coverage" && <>{field("coverageAmount", "Coverage amount ($)", "number")}{field("beneficiaryName", "Beneficiary name (optional)")}</>}
        {step.key === "review" && (
          <label>
            <input type="checkbox" checked={values.consent} onChange={set("consent")} />
            I consent to submit this fictional sample application.
          </label>
        )}
        <button type="button" disabled={stepIndex === 0} onClick={() => setStepIndex(stepIndex - 1)}>Back</button>
        <button type="submit">{stepIndex === STEPS.length - 1 ? "Submit sample application" : "Continue"}</button>
      </form>
      <p role="status" aria-live="polite">{result}</p>
    </main>
  );
}
