import db from '../db';

export type ProjectRow = {
  project_name: string;
  project_start: string;
  project_end: string;
  company: string;
  description: string;
  project_value: number;
  area: string;
};

export type Filters = {
  area?: string;
  keyword?: string;
};

export type Page = {
  page: number;
  perPage: number;
};

const BASE_SELECT = `
  SELECT
    p.project_name,
    p.project_start,
    p.project_end,
    c.company_name AS company,
    COALESCE(p.description, '') AS description,
    p.project_value,
    (
      SELECT MIN(area)
      FROM project_area_map m
      WHERE m.project_id = p.project_id
    ) AS area
  FROM projects p
  JOIN companies c ON c.company_id = p.company_id
`;

const BASE_COUNT = `
  SELECT COUNT(*) AS total
  FROM projects p
`;

function escapeLike(input: string): string {
  return input.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

function buildWhere(filters: Filters): { sql: string; params: Record<string, unknown> } {
  const clauses: string[] = [];
  const params: Record<string, unknown> = {};

  if (filters.area !== undefined && filters.area !== '') {
    clauses.push(`
      EXISTS (
        SELECT 1
        FROM project_area_map m
        WHERE m.project_id = p.project_id
          AND m.area = @area
      )
    `);
    params.area = filters.area;
  }

  if (filters.keyword !== undefined && filters.keyword !== '') {
    clauses.push(`p.project_name LIKE @keyword ESCAPE '\\'`);
    params.keyword = `%${escapeLike(filters.keyword)}%`;
  }

  return {
    sql: clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
}

export function listProjects(filters: Filters, page?: Page): { rows: ProjectRow[]; total: number } {
  const where = buildWhere(filters);
  const params: Record<string, unknown> = { ...where.params };

  let rowsSql = `${BASE_SELECT} ${where.sql} ORDER BY p.project_id`;
  if (page) {
    rowsSql += ' LIMIT @perPage OFFSET @offset';
    params.perPage = page.perPage;
    params.offset = (page.page - 1) * page.perPage;
  }

  const rows = db.prepare(rowsSql).all(params) as ProjectRow[];

  if (!page) {
    return { rows, total: rows.length };
  }

  const countSql = `${BASE_COUNT} ${where.sql}`;
  const count = db.prepare(countSql).get(where.params) as { total: number };

  return { rows, total: count.total };
}

export function listAreas(): string[] {
  const rows = db
    .prepare('SELECT DISTINCT area FROM project_area_map ORDER BY area')
    .all() as { area: string }[];

  return rows.map((row) => row.area);
}
