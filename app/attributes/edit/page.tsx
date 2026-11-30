"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import AttributeFormScreen from "@/components/attribute-form-screen";
import { RouteLoading } from "@/components/navigation-progress";

export default function EditAttributePage() {
  return (
    <Suspense fallback={<RouteLoading />}>
      <EditAttributeFromUrl />
    </Suspense>
  );
}

function EditAttributeFromUrl() {
  return <AttributeFormScreen attributeId={useSearchParams().get("id") ?? ""} />;
}
