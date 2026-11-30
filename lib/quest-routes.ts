export function questDetailHref(taskId: string) {
  return `/quests/detail?id=${encodeURIComponent(taskId)}`;
}
