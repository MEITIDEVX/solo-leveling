import type { AppDate } from "@/lib/indexed-db/types";
import { fromAppDate, getPreviousAppDate, isOffDay } from "./date";

export function getCurrentStreakDates({
  completionDates,
  taskCreatedDate,
  today,
  weeklyOffDay,
}: {
  completionDates: ReadonlySet<AppDate>;
  taskCreatedDate: AppDate;
  today: AppDate;
  weeklyOffDay: number;
}) {
  const streakDates = new Set<AppDate>();
  let cursor =
    completionDates.has(today) || isOffDay(today, weeklyOffDay)
      ? today
      : getPreviousAppDate(fromAppDate(today));

  while (cursor >= taskCreatedDate) {
    if (!completionDates.has(cursor) && !isOffDay(cursor, weeklyOffDay)) break;
    streakDates.add(cursor);
    cursor = getPreviousAppDate(fromAppDate(cursor));
  }

  return streakDates;
}
