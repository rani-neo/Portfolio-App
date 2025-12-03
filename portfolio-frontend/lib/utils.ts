// lib/utils.ts

// Simple className helper. You don't need any extra libraries.
export function cn(
  ...classes: Array<string | number | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}
