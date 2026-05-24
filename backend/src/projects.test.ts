import request from 'supertest';
import app from './app';

describe('GET /api/projects', () => {
  it('returns all 1800 projects when no params', async () => {
    const res = await request(app).get('/api/projects');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(1800);
    expect(res.headers['x-total-count']).toBe('1800');
  });

  it('returns 180 projects for area=London', async () => {
    const res = await request(app).get('/api/projects?area=London');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(180);
    expect(res.body.every((project: { area: string }) => project.area === 'London')).toBe(true);
  });

  it('filters by keyword case-insensitively on project_name', async () => {
    const res = await request(app).get('/api/projects?keyword=bridge');

    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((project: { project_name: string }) => /bridge/i.test(project.project_name))).toBe(true);
  });

  it('paginates correctly', async () => {
    const res = await request(app).get('/api/projects?area=London&page=1&per_page=10');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(10);
    expect(res.headers['x-total-count']).toBe('180');
    expect(res.headers['x-page']).toBe('1');
    expect(res.headers['x-per-page']).toBe('10');
  });

  it('400s on partial pagination', async () => {
    const res = await request(app).get('/api/projects?page=1');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_PAGINATION');
  });

  it('400s on page=0', async () => {
    const res = await request(app).get('/api/projects?page=0&per_page=10');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_PAGINATION');
  });

  it('400s on non-numeric page', async () => {
    const res = await request(app).get('/api/projects?page=abc&per_page=10');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_PAGINATION');
  });

  it('returns 200 [] for area that does not exist', async () => {
    const res = await request(app).get('/api/projects?area=Atlantis');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
    expect(res.headers['x-total-count']).toBe('0');
  });

  it('escapes LIKE wildcards in keyword', async () => {
    const res = await request(app).get('/api/projects?keyword=%25');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(0);
  });

  it('rejects per_page > 1000', async () => {
    const res = await request(app).get('/api/projects?page=1&per_page=10000');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_PAGINATION');
  });
});

describe('GET /api/areas', () => {
  it('returns the 10 expected areas alphabetically', async () => {
    const res = await request(app).get('/api/areas');

    expect(res.status).toBe(200);
    expect(res.body.areas).toEqual([
      'Birmingham',
      'Bristol',
      'Cardiff',
      'Edinburgh',
      'Glasgow',
      'Leeds',
      'Liverpool',
      'London',
      'Manchester',
      'Newcastle',
    ]);
  });
});
