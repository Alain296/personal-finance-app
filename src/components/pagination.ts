export interface PaginationOptions {
  totalItems: number;
  pageSize: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export function createPagination(options: PaginationOptions): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.className = "pagination";

  const totalPages = Math.max(1, Math.ceil(options.totalItems / options.pageSize));
  const currentPage = Math.min(Math.max(1, options.currentPage), totalPages);

  const prev = document.createElement("button");
  prev.type = "button";
  prev.textContent = "Prev";
  prev.disabled = currentPage <= 1;
  prev.addEventListener("click", () => options.onPageChange(currentPage - 1));

  const label = document.createElement("span");
  label.textContent = `Page ${currentPage} of ${totalPages}`;

  const next = document.createElement("button");
  next.type = "button";
  next.textContent = "Next";
  next.disabled = currentPage >= totalPages;
  next.addEventListener("click", () => options.onPageChange(currentPage + 1));

  wrapper.append(prev, label, next);
  return wrapper;
}
