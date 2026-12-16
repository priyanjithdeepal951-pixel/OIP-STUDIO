export interface QuoteFormInput {
  fullName: string;
  email: string;
  company: string;
  projectBrief: string;
}

export interface QuoteValidationErrors {
  fullName?: string;
  email?: string;
  company?: string;
  projectBrief?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateQuoteForm(input: QuoteFormInput): QuoteValidationErrors {
  const errors: QuoteValidationErrors = {};
  const trimmedName = input.fullName.trim();
  const trimmedEmail = input.email.trim();
  const trimmedCompany = input.company.trim();
  const trimmedBrief = input.projectBrief.trim();

  if (trimmedName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!trimmedEmail) {
    errors.email = 'Please provide a work or contact email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address (e.g., alex@company.com).';
  }

  if (trimmedCompany.length > 100) {
    errors.company = 'Company name must be 100 characters or fewer.';
  }

  if (trimmedBrief.length < 20) {
    errors.projectBrief =
      'Please describe your project goals and scope in at least 20 characters.';
  }

  return errors;
}

export function hasValidationErrors(errors: QuoteValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function generateQuoteReference(seedDate: Date = new Date()): string {
  const year = seedDate.getUTCFullYear().toString().slice(-2);
  const month = String(seedDate.getUTCMonth() + 1).padStart(2, '0');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `OIP-${year}${month}-${randomSuffix}`;
}
