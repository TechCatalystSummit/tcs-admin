/** Shapes returned (camelized) by the tcs-api moderation queues. */

export interface PendingOpportunity {
  id: string;
  type: string;
  title: string;
  description: string;
  company: string | null;
  location: string | null;
  compensation: string | null;
  url: string | null;
  closesAt: string | null;
  isAnonymous: boolean;
  industryTags: string[] | null;
  createdAt: string;
  posterProfile: {
    id: string;
    fullName: string | null;
    title: string | null;
    company: string | null;
    avatarUrl: string | null;
  } | null;
}

export interface PendingReview {
  id: string;
  productId: string;
  reviewerFunction: string | null;
  reviewerIndustry: string | null;
  companySizeRange: string | null;
  ratingOverall: number;
  monthsInUse: number | null;
  renewalIntent: string | null;
  problemStatement: string | null;
  adviceToPeers: string | null;
  vendorStrengths: string | null;
  vendorImprovements: string | null;
  createdAt: string;
  product: { id: string; name: string; vendor: string; category: string } | null;
}

export type ModerationKind = "opportunity" | "review";

export type ReportTargetType = "user" | "message" | "council_post" | "opportunity" | "review";

export interface ContentReport {
  id: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: "spam" | "harassment" | "inappropriate" | "fraud" | "other";
  details: string | null;
  status: "open" | "actioned" | "dismissed";
  createdAt: string;
  reporter: { id: string; name: string | null; email: string | null } | null;
  target: {
    exists: boolean;
    text: string | null;
    authorId: string | null;
    authorName: string | null;
    status: string | null;
  };
}
