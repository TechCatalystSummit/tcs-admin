import type { AdminMember, ApprovalRequest, MemberStatus, MemberTier } from "../types";
import type { ApiProfile } from "./types";

function toTier(tier?: string): MemberTier {
  const valid: MemberTier[] = ["community", "member", "inner_circle", "founders_table"];
  if (tier && valid.includes(tier as MemberTier)) return tier as MemberTier;
  return "community";
}

export function deriveStatus(profile: ApiProfile): MemberStatus {
  // approvalStatus comes from the admin endpoints and is the only place a suspension shows.
  if (profile.approvalStatus === "suspended") return "suspended";
  if (profile.approvalStatus === "declined") return "declined";
  if (profile.isApproved === false) return "pending";
  if (profile.membership?.status === "canceled") return "suspended";
  if (profile.membership?.status === "past_due") return "suspended";
  return "active";
}

export function mapProfileToAdminMember(profile: ApiProfile): AdminMember {
  const tier = toTier(profile.tier ?? profile.membership?.tier?.name);
  const annualPrice = profile.membership?.tier?.annualPrice ?? 0;

  return {
    id: profile.id,
    name: profile.name,
    email: profile.email ?? "",
    phone: profile.phone ?? "",
    title: profile.title ?? "",
    company: profile.company ?? "",
    city: profile.city ?? "",
    tier,
    role: profile.roleCategory ?? profile.role ?? "member",
    status: deriveStatus(profile),
    isVerified: profile.isVerified ?? false,
    photoUrl: profile.photoUrl ?? undefined,
    linkedinUrl: profile.linkedinUrl ?? undefined,
    bio: profile.bio ?? "",
    lookingFor: profile.lookingFor ?? [],
    canOffer: profile.canOffer ?? [],
    joinedAt: profile.createdAt ?? new Date().toISOString(),
    eventsAttended: profile.eventsCount ?? 0,
    introsRequested: profile.introsRequested ?? 0,
    introsReceived: profile.introsReceived ?? 0,
    mrr: annualPrice > 0 ? Math.round(annualPrice / 12 / 100) : 0,
    adminNotes: profile.approvalNotes ?? undefined,
  };
}

export function mapPendingToApproval(profile: ApiProfile): ApprovalRequest {
  return {
    id: profile.id,
    memberId: profile.id,
    name: profile.name,
    email: profile.email ?? "",
    company: profile.company ?? "",
    title: profile.title ?? "",
    city: profile.city ?? "",
    tier: toTier(profile.tier ?? profile.membership?.tier?.name),
    bio: profile.bio ?? "",
    status: "pending",
    submittedAt: profile.createdAt ?? new Date().toISOString(),
  };
}

export function statusToApiPatch(status: MemberStatus): { isApproved?: boolean; suspended?: boolean } {
  switch (status) {
    case "active":
      return { isApproved: true, suspended: false };
    case "pending":
    case "declined":
      return { isApproved: false };
    case "suspended":
      // The API blocks a suspended account on every request (approval_status = suspended).
      return { suspended: true };
    default:
      return {};
  }
}
