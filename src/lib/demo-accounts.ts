export const DEMO_PASSWORD = "CampusDeal26";

export const demoAccounts = [
  {
    role: "student" as const,
    email: "student@gmail.com",
    password: DEMO_PASSWORD,
  },
  {
    role: "merchant" as const,
    email: "store@gmail.com",
    password: DEMO_PASSWORD,
  },
  {
    role: "admin" as const,
    email: "admin@gmail.com",
    password: DEMO_PASSWORD,
  },
];
