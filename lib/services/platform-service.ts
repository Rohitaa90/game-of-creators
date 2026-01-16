import { Platform } from '@/types/database';

// Abstract Platform Fetcher Interface
interface PlatformMetricsFetcher {
  fetchMetrics(postUrl: string): Promise<{
    views: number;
    likes: number;
    comments: number;
    shares: number;
  }>;
  validateUrl(url: string): boolean;
}

// TikTok Implementation
class TikTokMetricsFetcher implements PlatformMetricsFetcher {
  validateUrl(url: string): boolean {
    return url.includes('tiktok.com') || url.includes('vm.tiktok.com');
  }

  async fetchMetrics(postUrl: string): Promise<{
    views: number;
    likes: number;
    comments: number;
    shares: number;
  }> {
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 400));

    // Mock TikTok metrics with realistic ranges
    return {
      views: Math.floor(Math.random() * 500000) + 10000,
      likes: Math.floor(Math.random() * 50000) + 1000,
      comments: Math.floor(Math.random() * 5000) + 100,
      shares: Math.floor(Math.random() * 10000) + 500,
    };
  }
}

// LinkedIn Implementation
class LinkedInMetricsFetcher implements PlatformMetricsFetcher {
  validateUrl(url: string): boolean {
    return url.includes('linkedin.com/posts/') || url.includes('linkedin.com/feed/update/');
  }

  async fetchMetrics(postUrl: string): Promise<{
    views: number;
    likes: number;
    comments: number;
    shares: number;
  }> {
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 400));

    // Mock LinkedIn metrics with realistic ranges
    return {
      views: Math.floor(Math.random() * 50000) + 1000,
      likes: Math.floor(Math.random() * 2000) + 50,
      comments: Math.floor(Math.random() * 500) + 10,
      shares: Math.floor(Math.random() * 1000) + 20,
    };
  }
}

// Abstract Factory
class PlatformServiceFactory {
  static createFetcher(platform: Platform): PlatformMetricsFetcher {
    switch (platform) {
      case 'tiktok':
        return new TikTokMetricsFetcher();
      case 'linkedin':
        return new LinkedInMetricsFetcher();
      default:
        throw new Error(`Unsupported platform: ${platform}`);
    }
  }
}

// Main Service
export class PlatformService {
  static detectPlatform(url: string): Platform | null {
    if (url.includes('tiktok.com') || url.includes('vm.tiktok.com')) {
      return 'tiktok';
    }
    if (url.includes('linkedin.com/posts/') || url.includes('linkedin.com/feed/update/')) {
      return 'linkedin';
    }
    return null;
  }

  static validateUrl(url: string, platform: Platform): boolean {
    const fetcher = PlatformServiceFactory.createFetcher(platform);
    return fetcher.validateUrl(url);
  }

  static async fetchMetrics(url: string, platform: Platform) {
    const fetcher = PlatformServiceFactory.createFetcher(platform);
    
    if (!fetcher.validateUrl(url)) {
      throw new Error(`Invalid ${platform} URL`);
    }

    return await fetcher.fetchMetrics(url);
  }
}
