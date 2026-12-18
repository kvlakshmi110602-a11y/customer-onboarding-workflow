// Shared onboarding logic — used by the REST API and the tests.
// Fictional sample data only. No real customer or employer data.

const COVERAGE_TYPES = ["Life", "Disability", "Retirement", "Annuity"];
const CONTACT_PREFS = ["Email", "Phone", "Text"];
const STEPS = ["personal", "contact", "coverage", "review"];

const sampleApplications = [
  { id: "APP-2001", firstName: "Alex", lastName: "Sample", coverageType: "Life", status: "Submitted" },
  { id: "APP-2002", firstName: "Jordan", lastName: "Demo", coverageType: "Retirement", status: "In review" },
];

function ageOn(dateOfBirth, today = new Date()) {
  const dob = new Date(dateOfBirth + "T00:00:00Z");
  if (Number.isNaN(dob.getTime())) return null;
  let age = today.getUTCFullYear() - dob.getUTCFullYear();
  const m = today.getUTCMonth() - dob.getUTCMonth();
  if (m < 0 || (m === 0 && today.getUTCDate() < dob.getUTCDate())) age -= 1;
  return age;
}

function validateStep(step, data = {}, today = new Date()) {
  const errors = {};
  if (step === "personal") {
    if (!data.firstName?.trim()) errors.firstName = "First name is required.";
    if (!data.lastName?.trim()) errors.lastName = "Last name is required.";
    if (!data.dateOfBirth) errors.dateOfBirth = "Date of birth is required.";
    else {
      const age = ageOn(data.dateOfBirth, today);
      if (age === null) errors.dateOfBirth = "Enter a valid date of birth.";
      else if (age < 18) errors.dateOfBirth = "Applicant must be at least 18 for this sample flow.";
      else if (age > 120) errors.dateOfBirth = "Enter a valid date of birth.";
    }
  } else if (step === "contact") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || "")) errors.email = "Enter a valid email address.";
    if ((data.phone || "").replace(/\D/g, "").length < 10) errors.phone = "Enter a 10-digit phone number.";
    if (!/^\d{5}(-\d{4})?$/.test(data.zipCode || "")) errors.zipCode = "Enter a valid ZIP code.";
    if (!CONTACT_PREFS.includes(data.contactPreference)) errors.contactPreference = "Choose a contact preference.";
  } else if (step === "coverage") {
    if (!COVERAGE_TYPES.includes(data.coverageType)) errors.coverageType = "Choose a coverage type.";
    const amount = Number(data.coverageAmount);
    if (!Number.isFinite(amount) || amount < 1000 || amount > 2000000)
      errors.coverageAmount = "Enter an amount between $1,000 and $2,000,000.";
    if (data.beneficiaryName !== undefined && data.beneficiaryName.trim().length > 0 && data.beneficiaryName.trim().length < 2)
      errors.beneficiaryName = "Beneficiary name looks too short.";
  } else if (step === "review") {
    if (data.consent !== true) errors.consent = "Consent is required to submit this sample application.";
  } else {
    errors.step = `Unknown step: ${step}`;
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

function validateApplication(data = {}, today = new Date()) {
  const errors = {};
  for (const step of STEPS) Object.assign(errors, validateStep(step, data, today).errors);
  return { valid: Object.keys(errors).length === 0, errors };
}

let nextId = 2003;
function submitApplication(data, today = new Date()) {
  const { valid, errors } = validateApplication(data, today);
  if (!valid) return { ok: false, errors };
  const application = {
    id: `APP-${nextId++}`,
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    coverageType: data.coverageType,
    coverageAmount: Number(data.coverageAmount),
    status: "Submitted",
    sampleDataOnly: true,
  };
  sampleApplications.push(application);
  return { ok: true, application };
}

function progressFor(step) {
  const index = STEPS.indexOf(step);
  return index === -1 ? 0 : Math.round(((index + 1) / STEPS.length) * 100);
}

module.exports = { COVERAGE_TYPES, CONTACT_PREFS, STEPS, sampleApplications, ageOn, validateStep, validateApplication, submitApplication, progressFor };
