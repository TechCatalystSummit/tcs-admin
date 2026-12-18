"use client";

import { QueryBoundary } from "@/shared/components/data-display/QueryBoundary";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/Tabs";
import { useOpenReports, usePendingOpportunities, usePendingReviews } from "../api/queries";
import { ModerationCard } from "../components/ModerationCard";
import { ReportCard } from "../components/ReportCard";

const label = (s: string | null | undefined) => (s ? s.replace(/_/g, " ") : "");
const join = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(" · ");

function Field({ name, value }: { name: string; value: string | null }) {
  if (!value) return null;
  return (
    <p className="whitespace-pre-line">
      <span className="text-xs font-semibold text-muted">{name}: </span>
      {value}
    </p>
  );
}

export default function ModerationPage() {
  const opps = usePendingOpportunities();
  const reviews = usePendingReviews();
  const reports = useOpenReports();
  const reportList = reports.data ?? [];
  const oppList = opps.data ?? [];
  const reviewList = reviews.data ?? [];

  return (
    <>
      <PageHeader
        title="Moderation"
        subtitle="Member reports, plus opportunities and tech reviews waiting for approval"
      />
      <Tabs defaultValue="reports">
        <TabsList className="mb-6">
          <TabsTrigger value="reports">Reports ({reportList.length})</TabsTrigger>
          <TabsTrigger value="opportunities">Opportunities ({oppList.length})</TabsTrigger>
          <TabsTrigger value="reviews">Tech reviews ({reviewList.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="reports">
          <QueryBoundary
            isLoading={reports.isLoading}
            isError={reports.isError}
            error={reports.error}
            onRetry={() => void reports.refetch()}
            isEmpty={!reports.isLoading && !reports.isError && reportList.length === 0}
            emptyTitle="No open reports"
            emptyDescription="Reports must be reviewed within 24 hours (promised in the app's Terms)."
          >
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {reportList.map((r) => (
                <ReportCard key={r.id} report={r} />
              ))}
            </div>
          </QueryBoundary>
        </TabsContent>

        <TabsContent value="opportunities">
          <QueryBoundary
            isLoading={opps.isLoading}
            isError={opps.isError}
            error={opps.error}
            onRetry={() => void opps.refetch()}
            isEmpty={!opps.isLoading && !opps.isError && oppList.length === 0}
            emptyTitle="No pending opportunities"
            emptyDescription="Every opportunity members posted has been reviewed."
          >
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {oppList.map((o) => (
                <ModerationCard
                  key={o.id}
                  kind="opportunity"
                  id={o.id}
                  title={o.title}
                  badge={label(o.type)}
                  meta={join(
                    o.posterProfile?.fullName ?? "Unknown member",
                    o.isAnonymous ? "posting anonymously" : null,
                    o.company,
                    o.location,
                  )}
                  submittedAt={o.createdAt}
                >
                  <p className="whitespace-pre-line line-clamp-6">{o.description}</p>
                  <Field name="Compensation" value={o.compensation} />
                  <Field name="Link" value={o.url} />
                  <Field name="Tags" value={o.industryTags?.join(", ") || null} />
                </ModerationCard>
              ))}
            </div>
          </QueryBoundary>
        </TabsContent>

        <TabsContent value="reviews">
          <QueryBoundary
            isLoading={reviews.isLoading}
            isError={reviews.isError}
            error={reviews.error}
            onRetry={() => void reviews.refetch()}
            isEmpty={!reviews.isLoading && !reviews.isError && reviewList.length === 0}
            emptyTitle="No pending reviews"
            emptyDescription="Every tech review has been published or rejected."
          >
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {reviewList.map((r) => (
                <ModerationCard
                  key={r.id}
                  kind="review"
                  id={r.id}
                  title={join(r.product?.name ?? "Unknown product", r.product?.vendor)}
                  badge={`${r.ratingOverall}/10`}
                  meta={join(r.reviewerFunction, r.reviewerIndustry, r.companySizeRange)}
                  submittedAt={r.createdAt}
                >
                  <Field name="Problem solved" value={r.problemStatement} />
                  <Field name="Strengths" value={r.vendorStrengths} />
                  <Field name="Improvements" value={r.vendorImprovements} />
                  <Field name="Advice to peers" value={r.adviceToPeers} />
                  <Field name="Renewal" value={label(r.renewalIntent) || null} />
                </ModerationCard>
              ))}
            </div>
          </QueryBoundary>
        </TabsContent>
      </Tabs>
    </>
  );
}
