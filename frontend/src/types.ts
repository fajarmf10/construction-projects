export type Project = {
  project_name: string;
  project_start: string;
  project_end: string;
  company: string;
  description: string;
  project_value: number;
  area: string;
};

export type ListParams = {
  area?: string;
  keyword?: string;
  page?: number;
  perPage?: number;
};

export type ListResult = {
  data: Project[];
  total: number;
  page?: number;
  perPage?: number;
};

export type ApiError = {
  error: {
    code: string;
    message: string;
  };
};
