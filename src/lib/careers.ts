/**
 * Open roles on /careers and the rules for the application forms. A new job is
 * one new entry in ROLES: the list, its page and its form all read from here.
 * The validators are plain functions so an API route can import the same ones
 * once submissions are wired up.
 */
import { validateEmail, validateName } from "./refund-validation";

export type Role = {
  slug: string;
  title: string;
  /** What an applicant decides on, shown as a labelled strip. */
  facts: { label: string; value: string }[];
  /** Finishes "We don’t care about …" */
  dontCare: string;
  statementBody: string;
  overview: string[];
  deliverables: { cadence: string; work: string }[];
  lookingFor: string[];
  beforeYouApply: string[];
};

export const ROLES: Role[] = [
  {
    slug: "social-media-intern",
    title: "Social Media Intern",
    facts: [
      { label: "Type", value: "Paid internship" },
      { label: "Length", value: "4 months, extendable" },
      { label: "Where", value: "Remote" },
      { label: "Start", value: "Immediate, January 2027" },
    ],
    dontCare: "degrees, fancy résumés, or years of professional experience.",
    statementBody:
      "We’re looking for someone who’s hungry to learn, takes initiative, backs their creative decisions, and genuinely wants to grow alongside the team.",
    overview: [
      "We’ve launched our first product and built a community of hundreds of customers. Now we’re looking for someone to help shape VHSMO’s social media presence as we scale.",
      "You’ll be responsible for VHSMO’s social media presence: ideation, content creation, social media management, community engagement, automations, analytics, and video production, working directly alongside the founders.",
      "You’ll be the sole intern handling social media at VHSMO, with active support and collaboration from the founders. We want someone who can take ownership, call the shots, and bring ideas to the table rather than simply wait for instructions.",
      "The internship runs for 4 months, with the possibility of extension based on performance.",
    ],
    deliverables: [
      { cadence: "7–12 a month", work: "Main-feed posts and reels, including ideation and editing." },
      { cadence: "Regular", work: "Instagram Story ideation." },
      { cadence: "Occasional", work: "Instagram ad ideation and editing." },
      { cadence: "Trial Reels", work: "Ideation and scriptwriting. No editing required for these." },
      {
        cadence: "Ongoing",
        work: "Social media management, community engagement, automations, and performance tracking.",
      },
    ],
    lookingFor: [
      "Someone who understands social media, has a strong creative instinct, isn’t afraid to experiment, and knows how to turn ideas into execution.",
      "Most importantly, someone who genuinely wants to work in a startup environment, push themselves, and make the entire team around them better.",
    ],
    beforeYouApply: [
      "We expect to shortlist fewer than 20% of applicants for interviews. Take your time with your application and make sure it genuinely reflects who you are, how you think, and what you can bring to VHSMO.",
      "Include anything that demonstrates your creativity, initiative, or abilities, whether it comes from professional experience or personal projects.",
    ],
  },
];

export function getRole(slug: string): Role | undefined {
  return ROLES.find((r) => r.slug === slug);
}

/** The open application, for anyone whose role isn't listed. */
export const PITCH = {
  slug: "pitch",
  title: "Pitch us",
  /** Cycled through the blank in "Hire me as your ____". */
  examples: ["meme historian", "photo nerd", "app builder", "store designer", "party starter"],
  intro: "No opening that fits? Tell us what you’d do at VHSMO and show us something you’ve made.",
};

export const GENDERS = ["Male", "Female", "Other"] as const;

export const ANSWER_MAX = 2000;

export type ApplicationValues = {
  name: string;
  /** ISO-2 country of the dial code. */
  country: string;
  /** Dial code without the "+". */
  dial: string;
  phone: string;
  email: string;
  gender: string;
  /** Only used when gender is "Other". */
  genderOther: string;
  age: string;
  occupation: string;
  why: string;
  edge: string;
  experience: string;
  links: string;
  anythingElse: string;
};

export type ApplicationErrors = Partial<Record<keyof ApplicationValues, string>>;

function required(value: string, message: string): string | undefined {
  return value.trim() ? undefined : message;
}

function validatePhone(phone: string, dial: string): string | undefined {
  if (!phone.trim()) return "Phone number is required.";
  if (!/^[\d\s()-]+$/.test(phone.trim())) return "Use digits only. Pick the country code on the left.";
  const digits = phone.replace(/\D/g, "");
  if (dial === "91" && digits.length !== 10) return "Enter a 10-digit mobile number.";
  if (digits.length < 5 || digits.length > 14) return "Enter a valid phone number.";
  return undefined;
}

function validateAge(value: string): string | undefined {
  const v = value.trim();
  if (!v) return "Age is required.";
  if (!/^[1-9]\d$/.test(v)) return "Enter your age in years.";
  return undefined;
}

/** Returns only the fields with errors. An empty object means it can be sent. */
export function validateApplication(v: ApplicationValues): ApplicationErrors {
  const all: ApplicationErrors = {
    name: v.name.trim().length > 80 ? "Name looks too long." : validateName(v.name),
    phone: validatePhone(v.phone, v.dial),
    email: validateEmail(v.email),
    gender: required(v.gender, "Choose an option."),
    age: validateAge(v.age),
    occupation: required(v.occupation, "Tell us what you’re studying or working on."),
    why: required(v.why, "Tell us why you want to work with VHSMO."),
    edge: required(v.edge, "Tell us what gives you an edge."),
    experience: required(v.experience, "Tell us about your experience, or write “No”."),
    links: required(v.links, "Add a link or description, or write N/A."),
  };
  return Object.fromEntries(Object.entries(all).filter(([, message]) => message));
}

/** The application form, one screen at a time. */
export const APPLICATION_STEPS: { title: string; fields: (keyof ApplicationValues)[] }[] = [
  { title: "About you", fields: ["name", "phone", "email", "gender", "age", "occupation"] },
  { title: "Why you", fields: ["why", "edge"] },
  { title: "Your work", fields: ["experience", "links", "anythingElse"] },
];

export type PitchValues = { name: string; email: string; idea: string; links: string };
export type PitchErrors = Partial<Record<keyof PitchValues, string>>;

export function validatePitch(v: PitchValues): PitchErrors {
  const all: PitchErrors = {
    name: v.name.trim().length > 80 ? "Name looks too long." : validateName(v.name),
    email: validateEmail(v.email),
    idea: required(v.idea, "Tell us what you’d do at VHSMO."),
  };
  return Object.fromEntries(Object.entries(all).filter(([, message]) => message));
}

/**
 * TODO: POST to an API route. Until then, never let a live visitor believe an
 * application was received.
 */
export async function sendApplication(_values: ApplicationValues | PitchValues): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Applications aren’t open yet. Please check back soon.");
  }
}
