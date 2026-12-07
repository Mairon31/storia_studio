import { SocialPlatform } from "@storia/schema";
import { FacebookReelsAdapter, InstagramReelsAdapter } from "./meta.js";
import { LinkedInVideoAdapter, PinterestVideoAdapter, XVideoAdapter } from "./professional.js";
import { TikTokAdapter } from "./tiktok.js";
import type { PlatformAdapter } from "./types.js";
import { YouTubeShortsAdapter } from "./youtube.js";

/**
 * Modular, extensible platform adapter registry.
 * Future platforms can register dynamically via `registerAdapter(...)`.
 */
export class PublishProvider {
  private readonly adapters = new Map<SocialPlatform, PlatformAdapter>();

  constructor(initialAdapters?: PlatformAdapter[]) {
    const defaults: PlatformAdapter[] = initialAdapters ?? [
      new YouTubeShortsAdapter(),
      new TikTokAdapter(),
      new InstagramReelsAdapter(),
      new FacebookReelsAdapter(),
      new XVideoAdapter(),
      new LinkedInVideoAdapter(),
      new PinterestVideoAdapter(),
    ];
    for (const adapter of defaults) {
      this.registerAdapter(adapter);
    }
  }

  registerAdapter(adapter: PlatformAdapter): void {
    this.adapters.set(adapter.platform, adapter);
  }

  get(platform: SocialPlatform): PlatformAdapter | undefined {
    return this.adapters.get(platform);
  }

  listAdapters(): PlatformAdapter[] {
    return [...this.adapters.values()];
  }
}
