import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Please enter your full name").max(80),
  email: z.string().email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .regex(/[A-Za-z]/, "Include at least one letter")
    .regex(/[0-9]/, "Include at least one number"),
  phone: z.string().max(30).optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export const forgotSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export const resetSchema = z.object({
  token: z.string().min(10),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .regex(/[A-Za-z]/, "Include at least one letter")
    .regex(/[0-9]/, "Include at least one number"),
});

export const profileSchema = z.object({
  name: z.string().min(2).max(80),
  phone: z.string().max(30).optional().or(z.literal("")),
  country: z.string().max(80).optional().or(z.literal("")),
  bio: z.string().max(400).optional().or(z.literal("")),
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword: z
    .string()
    .min(8, "Use at least 8 characters")
    .regex(/[A-Za-z]/, "Include at least one letter")
    .regex(/[0-9]/, "Include at least one number"),
});

export const bookingSchema = z.object({
  packageId: z.string().min(1),
  travelDate: z.string().min(1, "Choose a departure date"),
  travelers: z.coerce.number().int().min(1).max(20),
  rooms: z.coerce.number().int().min(1).max(10),
  paymentMethod: z.enum(["CARD", "BANK_TRANSFER", "PAYPAL"]).default("CARD"),
  specialRequests: z.string().max(800).optional().or(z.literal("")),
  travelerNames: z.array(z.string().min(1)).optional(),
});

export const reviewSchema = z.object({
  packageId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().max(100).optional().or(z.literal("")),
  comment: z.string().min(10, "Tell us a little more (10+ characters)").max(1200),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().max(30).optional().or(z.literal("")),
  subject: z.string().min(3, "Add a subject"),
  message: z.string().min(10, "Tell us a little more").max(2000),
  type: z.enum(["GENERAL", "SUPPORT", "CANCELLATION"]).default("GENERAL"),
});

export const newsletterSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  name: z.string().max(80).optional().or(z.literal("")),
});

export const destinationSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).optional(),
  country: z.string().min(2),
  region: z.string().min(2),
  category: z.string().min(2),
  tagline: z.string().min(4),
  description: z.string().min(10),
  longDescription: z.string().min(20),
  heroImage: z.string().min(1),
  image: z.string().min(1),
  gallery: z.string().default("[]"),
  highlights: z.string().default("[]"),
  bestTimeToVisit: z.string().min(2),
  language: z.string().min(2),
  currency: z.string().default("USD"),
  rating: z.coerce.number().min(0).max(5).default(4.8),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const packageSchema = z.object({
  title: z.string().min(3),
  slug: z.string().optional(),
  destinationId: z.string().min(1, "Choose a destination"),
  summary: z.string().min(10),
  description: z.string().min(20),
  durationDays: z.coerce.number().int().min(1).max(90),
  durationNights: z.coerce.number().int().min(0).max(90),
  price: z.coerce.number().min(1),
  oldPrice: z.coerce.number().optional().nullable(),
  category: z.string().min(2),
  style: z.string().min(2),
  maxTravelers: z.coerce.number().int().min(1).max(50),
  accommodation: z.string().min(2),
  departureCity: z.string().min(2),
  image: z.string().min(1),
  gallery: z.string().default("[]"),
  included: z.string().default("[]"),
  excluded: z.string().default("[]"),
  highlights: z.string().default("[]"),
  availableDates: z.string().default("[]"),
  itinerary: z
    .array(
      z.object({
        day: z.coerce.number().int().min(1),
        title: z.string().min(2),
        description: z.string().min(2),
        meals: z.string().optional().or(z.literal("")),
        accommodation: z.string().optional().or(z.literal("")),
      })
    )
    .default([]),
  featured: z.boolean().default(false),
  status: z.enum(["ACTIVE", "DRAFT", "ARCHIVED"]).default("ACTIVE"),
});

export const testimonialSchema = z.object({
  name: z.string().min(2),
  location: z.string().min(2),
  quote: z.string().min(10),
  tripName: z.string().optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  featured: z.boolean().default(true),
});

export const offerSchema = z.object({
  title: z.string().min(2),
  subtitle: z.string().min(2),
  description: z.string().min(10),
  badge: z.string().min(2),
  discount: z.string().min(1),
  image: z.string().min(1),
  ctaLabel: z.string().default("View offer"),
  ctaHref: z.string().default("/packages"),
  active: z.boolean().default(true),
});

export type DestinationInput = z.infer<typeof destinationSchema>;
export type PackageInput = z.infer<typeof packageSchema>;
