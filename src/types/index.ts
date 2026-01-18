export interface ShortenedUrl {
  id: string;
  original_url: string;
  short_code: string;
  custom_alias: boolean;
  clicks: number;
  created_at: string;
  qr_code?: string;
}

export interface AnalyticsData {
  id: string;
  url_id: string;
  clicked_at: string;
  user_agent: string;
  referer: string;
  ip_address?: string;
}
