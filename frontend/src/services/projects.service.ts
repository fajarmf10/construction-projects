import angular from 'angular';
import { ListParams, ListResult, Project } from '../types';

class ProjectsService {
  static $inject = ['$http'];

  constructor(private readonly $http: angular.IHttpService) {}

  listProjects(params: ListParams): angular.IPromise<ListResult> {
    const query: Record<string, string> = {};

    if (params.area) query.area = params.area;
    if (params.keyword) query.keyword = params.keyword;

    if (params.page !== undefined && params.perPage !== undefined) {
      query.page = String(params.page);
      query.per_page = String(params.perPage);
    }

    return this.$http
      .get<Project[]>('/api/projects', { params: query })
      .then((resp: angular.IHttpResponse<Project[]>) => ({
        data: resp.data,
        total: Number(resp.headers('X-Total-Count') ?? resp.data.length),
        page: resp.headers('X-Page') ? Number(resp.headers('X-Page')) : undefined,
        perPage: resp.headers('X-Per-Page') ? Number(resp.headers('X-Per-Page')) : undefined,
      }));
  }

  listAreas(): angular.IPromise<string[]> {
    return this.$http
      .get<{ areas: string[] }>('/api/areas')
      .then((resp: angular.IHttpResponse<{ areas: string[] }>) => resp.data.areas);
  }
}

angular.module('gleniganApp').service('projectsService', ProjectsService);
