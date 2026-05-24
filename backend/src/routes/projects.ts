import { NextFunction, Request, Response, Router } from 'express';
import { sendError } from '../http/errors';
import { listAreas, listProjects } from '../repositories/projects';
import { parseProjectsQuery } from './projects-query';

const router = Router();

router.get('/projects', (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = parseProjectsQuery(req.query);
    if (!query.ok) return sendError(res, 400, query.error);

    const { filters, page } = query.value;
    const { rows, total } = listProjects(filters, page);

    res.set('X-Total-Count', String(total));
    if (page) {
      res.set('X-Page', String(page.page));
      res.set('X-Per-Page', String(page.perPage));
    }

    res.set('Cache-Control', 'public, max-age=60');
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
});

router.get('/areas', (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.set('Cache-Control', 'public, max-age=3600');
    return res.json({ areas: listAreas() });
  } catch (err) {
    return next(err);
  }
});

export default router;
