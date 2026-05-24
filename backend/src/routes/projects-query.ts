import { Request } from 'express';
import { ApiError } from '../http/errors';
import { Filters, Page } from '../repositories/projects';

const MAX_PER_PAGE = 1000;

type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: ApiError };

type ProjectsQuery = {
  filters: Filters;
  page?: Page;
};

function parsePositiveInt(value: unknown): number | null {
  if (typeof value !== 'string') return null;
  if (!/^\d+$/.test(value)) return null;

  const parsed = Number.parseInt(value, 10);
  return parsed > 0 ? parsed : null;
}

function parseOptionalString(value: unknown, name: string): ParseResult<string | undefined> {
  if (value === undefined) {
    return { ok: true, value: undefined };
  }

  if (typeof value !== 'string') {
    return {
      ok: false,
      error: {
        code: 'INVALID_QUERY',
        message: `\`${name}\` must be a single string`,
      },
    };
  }

  return { ok: true, value };
}

function parsePagination(pageRaw: unknown, perPageRaw: unknown): ParseResult<Page | undefined> {
  const pageProvided = pageRaw !== undefined;
  const perPageProvided = perPageRaw !== undefined;

  if (pageProvided !== perPageProvided) {
    return {
      ok: false,
      error: {
        code: 'INVALID_PAGINATION',
        message: '`page` and `per_page` must be provided together',
      },
    };
  }

  if (!pageProvided || !perPageProvided) {
    return { ok: true, value: undefined };
  }

  const page = parsePositiveInt(pageRaw);
  const perPage = parsePositiveInt(perPageRaw);

  if (page === null || perPage === null) {
    return {
      ok: false,
      error: {
        code: 'INVALID_PAGINATION',
        message: '`page` and `per_page` must be positive integers',
      },
    };
  }

  if (perPage > MAX_PER_PAGE) {
    return {
      ok: false,
      error: {
        code: 'INVALID_PAGINATION',
        message: `\`per_page\` cannot exceed ${MAX_PER_PAGE}`,
      },
    };
  }

  return { ok: true, value: { page, perPage } };
}

export function parseProjectsQuery(query: Request['query']): ParseResult<ProjectsQuery> {
  const area = parseOptionalString(query.area, 'area');
  if (!area.ok) return area;

  const keyword = parseOptionalString(query.keyword, 'keyword');
  if (!keyword.ok) return keyword;

  const page = parsePagination(query.page, query.per_page);
  if (!page.ok) return page;

  return {
    ok: true,
    value: {
      filters: {
        area: area.value,
        keyword: keyword.value,
      },
      page: page.value,
    },
  };
}
