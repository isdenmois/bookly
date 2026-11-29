/** Lightweight book shape passed from a list screen to the top-rate comparison. */
export interface TopRateBook {
  id: string;
  title: string;
  author: string;
  thumbnail: string | null;
  rating?: number | null;
  date?: number;
}
