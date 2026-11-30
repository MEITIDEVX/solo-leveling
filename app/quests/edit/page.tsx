"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { RouteLoading } from "@/components/navigation-progress";
import QuestFormScreen from "@/components/quest-form-screen";

export default function EditQuestPage() {
  return (
    <Suspense fallback={<RouteLoading />}>
      <EditQuestFromUrl />
    </Suspense>
  );
}

function EditQuestFromUrl() {
  return <QuestFormScreen taskId={useSearchParams().get("id") ?? ""} />;
}
