export type StaffRole = "admin" | "super_admin";

export interface StaffMember {
  id: string;
  name: string;
  email: string | null;
  role: StaffRole;
  createdAt?: string;
}

export const ROLE_LABELS: Record<StaffRole, string> = {
  admin: "Staff",
  super_admin: "Super admin",
};

export const ROLE_HELP: Record<StaffRole, string> = {
  admin: "Full admin dashboard and the door scanner in the app.",
  super_admin: "Everything staff can do, plus adding and removing staff.",
};
