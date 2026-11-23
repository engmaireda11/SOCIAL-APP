export interface IPaginate<T> {
  currentPage: number;
  count: number;
  pages: number;
  limit: number;
  docs: T[];
}
