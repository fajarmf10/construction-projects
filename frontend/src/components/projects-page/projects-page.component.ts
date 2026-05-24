import angular from 'angular';
import { ApiError, ListParams, ListResult, Project } from '../../types';
import template from './projects-page.template.html';
import './projects-page.css';

type ProjectsService = {
  listProjects(params: ListParams): angular.IPromise<ListResult>;
  listAreas(): angular.IPromise<string[]>;
};

class ProjectsPageController {
  static $inject = ['projectsService', '$timeout'];

  search = '';
  selectedArea = '';
  perPage = 25;
  page = 1;

  areas: string[] = [];
  projects: Project[] = [];
  total = 0;
  loading = false;
  errorMessage: string | null = null;

  private debounceTimer: angular.IPromise<void> | null = null;
  private readonly debounceMs = 300;

  constructor(
    private readonly projectsService: ProjectsService,
    private readonly $timeout: angular.ITimeoutService,
  ) {}

  $onInit(): void {
    this.projectsService.listAreas().then((areas) => {
      this.areas = areas;
    });

    this.fetch();
  }

  $onDestroy(): void {
    this.cancelDebounce();
  }

  onFilterChange(): void {
    this.cancelDebounce();
    this.debounceTimer = this.$timeout(() => {
      this.page = 1;
      this.fetch();
    }, this.debounceMs);
  }

  onSearchClick(): void {
    this.cancelDebounce();
    this.page = 1;
    this.fetch();
  }

  onPerPageChange(): void {
    this.page = 1;
    this.fetch();
  }

  prevPage(): void {
    if (this.page <= 1) return;

    this.page -= 1;
    this.fetch();
  }

  nextPage(): void {
    if (this.page >= this.totalPages()) return;

    this.page += 1;
    this.fetch();
  }

  totalPages(): number {
    return Math.max(1, Math.ceil(this.total / this.perPage));
  }

  formatGbp(value: number): string {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      maximumFractionDigits: 0,
    }).format(value);
  }

  formatDate(value: string): string {
    const date = new Date(value.replace(' ', 'T'));
    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  private fetch(): void {
    this.loading = true;
    this.errorMessage = null;

    this.projectsService
      .listProjects({
        area: this.selectedArea || undefined,
        keyword: this.search || undefined,
        page: this.page,
        perPage: this.perPage,
      })
      .then(
        (result) => {
          this.projects = result.data;
          this.total = result.total;
        },
        (resp: angular.IHttpResponse<ApiError>) => {
          this.projects = [];
          this.total = 0;
          this.errorMessage = resp.data?.error?.message ?? 'Failed to load projects';
        },
      )
      .finally(() => {
        this.loading = false;
      });
  }

  private cancelDebounce(): void {
    if (!this.debounceTimer) return;

    this.$timeout.cancel(this.debounceTimer);
    this.debounceTimer = null;
  }
}

angular.module('gleniganApp').component('projectsPage', {
  template,
  controller: ProjectsPageController,
});
