export interface ApiResponse<T> {
  data: T;
  msg: string;
}

/**
 * Backend paginated response shape:
 * { data: Movie[] | Theater[] | User[], msg, page, page_count, current_data_count }
 * The data is a flat array, NOT a page-keyed object.
 */
export interface PaginatedResponse<T> {
  data: T[];
  msg: string;
  page: number;
  page_count: number;
  current_data_count: number;
  total_count?: number;
}

export interface ApiError {
  status: number;
  error: string;
  message: string;
  path: string;
}
