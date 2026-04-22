import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { normalizeActivityTitle } from '@/activity/domain/utils/normalize-activity-title';

@Injectable()
export class EmailUrlService {
  private readonly unsubscribeUrl =
    'https://pulse.app/preferencias/notificaciones';

  constructor(private readonly configService: ConfigService) {}

  getUnsubscribeUrl(): string {
    return this.unsubscribeUrl;
  }

  buildInviteUrl(): string {
    const appBaseUrl = this.getAppBaseUrl();

    if (!appBaseUrl) {
      return '';
    }

    const url = new URL('sign-in', this.ensureTrailingSlash(appBaseUrl));
    url.searchParams.set('mode', 'sign-up');

    return url.toString();
  }

  buildActivitiesUrl(): string {
    return this.joinUrl(this.getAppBaseUrl(), 'activities');
  }

  buildActivityUrl(title: string, fallbackRef?: string): string {
    const normalizedTitle = normalizeActivityTitle(title);
    const activityReference = normalizedTitle || fallbackRef || '';

    return this.joinUrl(this.getAppBaseUrl(), `activity/${activityReference}`);
  }

  buildReviewUrl(title: string, fallbackRef?: string): string {
    const normalizedTitle = normalizeActivityTitle(title);
    const activityReference = normalizedTitle || fallbackRef || '';

    return this.joinUrl(this.getAppBaseUrl(), `review/${activityReference}`);
  }

  buildOrderUrl(orderId: string): string {
    return this.joinUrl(this.getAppBaseUrl(), `order/${orderId}`);
  }

  buildDashboardUrl(): string {
    return this.getDashboardBaseUrl();
  }

  buildMoveDashboardUrl(): string {
    return this.joinUrl(this.getDashboardBaseUrl(), 'move');
  }

  buildDashboardOrderUrl(orderId: string): string {
    const dashboardUrl = this.getDashboardBaseUrl();

    if (!dashboardUrl) {
      return '';
    }

    const url = new URL('/orders', this.ensureTrailingSlash(dashboardUrl));
    url.searchParams.set('orderId', orderId);

    return url.toString();
  }

  private getAppBaseUrl(): string {
    return this.configService.get<string>('APP_URL') ?? '';
  }

  private getDashboardBaseUrl(): string {
    return this.configService.get<string>('DASHBOARD_URL') ?? '';
  }

  private joinUrl(baseUrl: string, path: string): string {
    if (!baseUrl) {
      return '';
    }

    return new URL(path, this.ensureTrailingSlash(baseUrl)).toString();
  }

  private ensureTrailingSlash(value: string): string {
    return value.endsWith('/') ? value : `${value}/`;
  }
}
