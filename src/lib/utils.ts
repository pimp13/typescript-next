export { cn } from "cn";

export function truncateText(text: string, limit = 50) {
  return text.length > limit ? `${text.slice(0, limit)}...` : text;
}
