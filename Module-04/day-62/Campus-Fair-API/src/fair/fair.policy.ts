export interface FairEvent {
  id: string;
  title: string;
  organizerId: string;
  status: "DRAFT" | "PUBLISHED";
  posterFile?: string;
}