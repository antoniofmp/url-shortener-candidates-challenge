/**
 * What the UI knows about a link. Plain, serialisable data (dates are ISO strings), so
 * this file is safe to import from client components.
 */
export interface LinkView {
  code: string;
  shortUrl: string;
  originalUrl: string;
  clickCount: number;
  createdAt: string;
  lastClickedAt: string | null;
}

export interface LinkListView {
  items: LinkView[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
