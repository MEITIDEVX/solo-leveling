import { Capacitor, registerPlugin } from "@capacitor/core";
import { liveQuery } from "dexie";
import { db } from "@/lib/indexed-db/database";
import type { AppDate } from "@/lib/indexed-db/types";
import { fromAppDate, toAppDate } from "./date";
import { getCurrentStreakDates } from "./task-streak";

const dailyQuestWidgets = registerPlugin<{
  publish(options: { snapshot: string }): Promise<void>;
}>("DailyQuestWidgets");

export function subscribeToDailyQuestWidgets(
  language: string,
  displayTitle: (title: string) => string,
) {
  if (Capacitor.getPlatform() !== "android") return;

  // Observe committed Dexie transactions, including changes made by any screen.
  const subscription = liveQuery(() => buildSnapshot(language, displayTitle)).subscribe({
    next(snapshot) {
      void dailyQuestWidgets.publish({ snapshot: JSON.stringify(snapshot) }).catch(reportError);
    },
    error: reportError,
  });
  return () => subscription.unsubscribe();
}

async function buildSnapshot(language: string, displayTitle: (title: string) => string) {
  const today = toAppDate();
  const displayDates = [0, 1, 2].map((offset) => {
    const date = fromAppDate(today);
    date.setDate(date.getDate() + offset);
    return toAppDate(date);
  });

  return db.transaction("r", [db.tasks, db.taskCompletions, db.userProgress], async () => {
    const tasks = await db.tasks.where("kind").equals("daily")
      .filter((task) => task.status === "active").toArray();
    const progress = await db.userProgress.toCollection().first();
    const weeklyOffDay = progress?.weeklyOffDay ?? 5;
    const taskIds = tasks.map((task) => task.id);
    const completions = await db.taskCompletions.where("taskId").anyOf(taskIds).toArray();
    const dateSets = new Map<string, Set<AppDate>>();

    for (const completion of completions) {
      const dates = dateSets.get(completion.taskId) ?? new Set<AppDate>();
      dates.add(completion.completedForDate);
      dateSets.set(completion.taskId, dates);
    }

    return {
      version: 1,
      date: today,
      language,
      weeklyOffDay,
      tasks: tasks.map((task) => {
        const completionDates = dateSets.get(task.id) ?? new Set<AppDate>();
        const taskCreatedDate = toAppDate(new Date(task.createdAt));
        return {
          id: task.id,
          title: displayTitle(task.title),
          completionDates: displayDates.filter((date) => completionDates.has(date)),
          streaks: Object.fromEntries(displayDates.map((date) => [
            date,
            getCurrentStreakDates({
              completionDates,
              taskCreatedDate,
              today: date,
              weeklyOffDay,
            }).size,
          ])),
        };
      }),
    };
  });
}

function reportError(error: unknown) {
  console.error("Failed to sync daily quest widgets", error);
}
