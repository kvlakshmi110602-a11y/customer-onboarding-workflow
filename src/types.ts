export type OnboardingStep = "personal" | "contact" | "coverage" | "review";

export interface OnboardingValues {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  zipCode: string;
  contactPreference: "Email" | "Phone" | "Text" | "";
  coverageType: "Life" | "Disability" | "Retirement" | "Annuity" | "";
  coverageAmount: string;
  beneficiaryName: string;
  consent: boolean;
}

export type FieldErrors = Partial<Record<keyof OnboardingValues, string>>;

export interface SubmittedApplication {
  id: string;
  coverageType: string;
  status: string;
  sampleDataOnly: true;
}
