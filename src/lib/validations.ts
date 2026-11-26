import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers and underscores"),
  email: z.string().email("Invalid email address"),
  displayName: z.string().min(2, "Display name must be at least 2 characters").max(50),
  countryCode: z.string().min(1, "Country code is required").max(5, "Invalid country code"),
  phone: z.string().min(7, "Phone number must be at least 7 digits").max(15, "Phone number is too long").regex(/^[0-9]+$/, "Phone number must only contain digits"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[a-zA-Z]/, "Password must contain at least one letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  confirmPassword: z.string(),
  referralCode: z.string().max(50).optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const profileEditSchema = z.object({
  displayName: z.string().min(2).max(50),
  bio: z.string().max(500).optional(),
  location: z.string().max(100).optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
  dateOfBirth: z.string().optional(),
});

export const rechargeSchema = z.object({
  amount: z.number().min(10, "Minimum recharge is $10").max(100000, "Maximum recharge is $100,000"),
  paymentMethod: z.enum(["TRC20", "ERC20", "ETH", "BTC", "BANK_TRANSFER", "OTHER"]),
  transactionId: z.string().trim().max(200).optional().or(z.literal("")),
});

export const withdrawSchema = z.object({
  amount: z.number().positive("Amount must be greater than 0"),
  paymentMethodId: z.string().min(1, "Select a payment method"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[a-zA-Z]/, "Must contain at least one letter")
    .regex(/[0-9]/, "Must contain at least one number"),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const reportSchema = z.object({
  type: z.enum(["SPAM", "HARASSMENT", "FAKE_PROFILE", "INAPPROPRIATE", "OTHER"]),
  reason: z.string().min(10, "Please provide more details"),
});

export const zellePaymentSchema = z.object({
  type: z.literal("ZELLE"),
  zelleHandle: z
    .string()
    .min(3, "Enter a valid Zelle email or phone number")
    .max(100, "Zelle handle is too long")
    .refine(
      (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || /^\+?[0-9]{10,15}$/.test(v.replace(/[\s()-]/g, "")),
      "Enter a valid Zelle email or US phone number"
    ),
});

export const cryptoPaymentSchema = z.object({
  type: z.enum(["TRC20", "ERC20", "ETH", "BTC"]),
  walletAddress: z.string().trim().min(10, "Wallet address is too short").max(200, "Wallet address is too long"),
});

export const bankAccountPaymentSchema = z.object({
  type: z.literal("BANK_ACCOUNT"),
  bankName: z.string().min(2, "Bank name is required").max(100),
  accountHolder: z.string().min(2, "Account holder name is required").max(100),
  accountType: z.enum(["CHECKING", "SAVINGS"], { message: "Select an account type" }),
  routingNumber: z.string().regex(/^[0-9]{9}$/, "Enter a valid 9-digit routing number"),
  accountNumber: z
    .string()
    .min(4, "Account number must be at least 4 digits")
    .max(17, "Account number is too long")
    .regex(/^[0-9 ]+$/, "Account number must contain only digits"),
});

export const addPaymentMethodSchema = z.discriminatedUnion("type", [
  zellePaymentSchema,
  bankAccountPaymentSchema,
  cryptoPaymentSchema,
]);

export const verificationSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(100),
  idType: z.enum(["DRIVERS_LICENSE", "STATE_ID", "US_PASSPORT", "PASSPORT_CARD"]),
  documentUrl: z.string().min(1, "ID document is required"),
  selfieUrl: z.string().optional(),
});

export const bannerSchema = z.object({
  id: z.string().optional(),
  slug: z.string().max(50).optional().or(z.literal("")),
  title: z.string().min(1, "Title is required").max(100),
  subtitle: z.string().max(200).optional().or(z.literal("")),
  imageUrl: z.string().min(1, "Image URL is required").url("Invalid image URL"),
  linkUrl: z.string().max(200).optional().or(z.literal("")),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileEditInput = z.infer<typeof profileEditSchema>;
export type RechargeInput = z.infer<typeof rechargeSchema>;
export type WithdrawInput = z.infer<typeof withdrawSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ReportInput = z.infer<typeof reportSchema>;
export type PaymentMethodInput = z.infer<typeof addPaymentMethodSchema>;
export type VerificationInput = z.infer<typeof verificationSchema>;
export type BannerInput = z.infer<typeof bannerSchema>;