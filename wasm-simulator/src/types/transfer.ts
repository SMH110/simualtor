export type Transfer = {
  flowRate: number;
  source: string;
  destination: string;
  id: string;
  start: string; // ISO 8601 date string
  end: string; // ISO 8601 date string
};
