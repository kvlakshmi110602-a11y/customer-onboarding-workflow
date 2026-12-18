const { test } = require("node:test");
const assert = require("node:assert/strict");
const { validateStep, validateApplication, submitApplication, progressFor, ageOn } = require("../lib/onboarding");

const TODAY = new Date("2026-12-17T00:00:00Z");
const valid = {
  firstName: "Alex", lastName: "Sample", dateOfBirth: "1990-05-01",
  email: "alex@example.com", phone: "555-010-1234", zipCode: "75001",
  contactPreference: "Email", coverageType: "Life", coverageAmount: 250000,
  beneficiaryName: "Jamie Sample", consent: true,
};

test("personal step accepts a valid adult", () => {
  assert.equal(validateStep("personal", valid, TODAY).valid, true);
});
test("personal step rejects under-18 and missing names", () => {
  const r = validateStep("personal", { firstName: "", lastName: "", dateOfBirth: "2015-01-01" }, TODAY);
  assert.equal(r.valid, false);
  assert.ok(r.errors.firstName && r.errors.dateOfBirth);
});
test("age calculation handles birthday boundary", () => {
  assert.equal(ageOn("2008-12-17", TODAY), 18);
  assert.equal(ageOn("2008-12-18", TODAY), 17);
});
test("contact step validates email, phone, ZIP, preference", () => {
  const r = validateStep("contact", { email: "nope", phone: "123", zipCode: "abc", contactPreference: "Fax" }, TODAY);
  assert.deepEqual(Object.keys(r.errors).sort(), ["contactPreference", "email", "phone", "zipCode"]);
});
test("coverage step enforces type and amount range", () => {
  assert.equal(validateStep("coverage", valid, TODAY).valid, true);
  assert.equal(validateStep("coverage", { coverageType: "Auto", coverageAmount: 10 }, TODAY).valid, false);
});
test("review step requires consent", () => {
  assert.equal(validateStep("review", { consent: false }, TODAY).valid, false);
  assert.equal(validateStep("review", { consent: true }, TODAY).valid, true);
});
test("full application validates and submits with a sample ID", () => {
  assert.equal(validateApplication(valid, TODAY).valid, true);
  const r = submitApplication(valid, TODAY);
  assert.equal(r.ok, true);
  assert.match(r.application.id, /^APP-\d+$/);
  assert.equal(r.application.sampleDataOnly, true);
});
test("invalid submission returns field errors, no application", () => {
  const r = submitApplication({ ...valid, email: "bad" }, TODAY);
  assert.equal(r.ok, false);
  assert.ok(r.errors.email);
});
test("progress percentages follow step order", () => {
  assert.equal(progressFor("personal"), 25);
  assert.equal(progressFor("review"), 100);
  assert.equal(progressFor("nope"), 0);
});
