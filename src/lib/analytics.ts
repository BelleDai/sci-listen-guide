/* ----------------------------------------------------------------
 * analytics.ts  –  GA4 event tracking helper
 * All trackEvent() calls are no-ops if gtag is not loaded yet
 * (e.g. during SSR or if the user has an ad-blocker).
 * ---------------------------------------------------------------- */

type GTagEvent = {
  [key: string]: string | number | boolean | undefined;
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const trackMeta = (
  command: "track" | "trackCustom",
  eventName: string,
  params?: GTagEvent
): void => {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  try {
    window.fbq(command, eventName, params);
  } catch {
    // ignore if blocked
  }
};

export const trackEvent = (
  eventName: string,
  params?: GTagEvent
): void => {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  // Use transport: "beacon" to ensure event data is sent successfully even when page unloads/navigates away!
  window.gtag("event", eventName, {
    ...params,
    transport: "beacon",
  });
};

// ── Convenience wrappers ───────────────────────────────────────────

/** Called when user lands on the Episode page */
export const trackEpisodeLanded = (episodeId: string, episodeTitle: string, source?: string) => {
  trackEvent("episode_landed", {
    episode_id: episodeId,
    episode_title: episodeTitle,
    entry_source: source || "search", // Original registered name
    episode_entry_source: source || "search", // Backup / renamed name
  });
  trackMeta("track", "ViewContent", {
    content_type: "science_guide",
    content_name: episodeTitle,
    episode_id: episodeId,
  });
};

/** Called whenever the user clicks "下一步" and reaches a new Section */
export const trackEpisodeStep = (step: number, episodeId: string, episodeTitle: string) =>
  trackEvent("episode_step_reached", {
    step_number: step,
    episode_id: episodeId,
    episode_title: episodeTitle,
  });

/** Called when user clicks the final CTA "任務達成" button */
export const trackEpisodeCompleted = (episodeId: string, episodeTitle: string) => {
  trackEvent("episode_completed", {
    episode_id: episodeId,
    episode_title: episodeTitle,
  });
  trackMeta("trackCustom", "GuideCompleted", {
    episode_id: episodeId,
  });
};

/** Called when user reveals an answer (via spin or direct show) */
export const trackAnswerOpened = (sectionId: string, episodeId: string, isSpin: boolean) =>
  trackEvent("answer_opened", {
    section_id: sectionId, // "audio_question" or "family_discussion"
    section: sectionId, // Backup parameter name
    episode_id: episodeId,
    is_spin: isSpin ? "yes" : "no", // "yes" or "no" to record whether there was a spin
  });

/** Called when user clicks a platform link (Apple, Spotify, YouTube, KKBOX, Facebook) */
export const trackOutboundClick = (platform: string, source: string) => {
  trackEvent("outbound_click", {
    outbound_platform: platform,
    click_platform: platform, // Backup parameter name
    outbound_source: source, // e.g. "player_launch" | "home" | "footer"
  });
  if (/^(apple_podcasts|spotify|kkbox|youtube|firstory)$/.test(platform) && source !== "home_latest" && source !== "home_search") {
    trackMeta("trackCustom", "ListenPlay", {
      source_event: "outbound_click",
      platform,
      placement: source,
    });
  }
};

/**
 * Called when user clicks a listen link of a specific episode on the home page.
 * Note: an outbound click is NOT a confirmed listen / follow.
 */
export const trackPodcastEpisodeClick = (params: {
  episodeId: string;
  episodeTitle: string;
  platform: string;
  source: string; // "home_latest" | "home_search"
}) => {
  trackEvent("podcast_episode_click", {
    podcast_episode_id: params.episodeId,
    podcast_episode_title: params.episodeTitle,
    podcast_platform: params.platform,
    click_source: params.source,
  });
  if (/^(apple_podcasts|spotify|firstory)$/.test(params.platform)) {
    trackMeta("trackCustom", "ListenPlay", {
      source_event: "podcast_episode_click",
      platform: params.platform,
      episode_id: params.episodeId,
      placement: params.source,
    });
  } else if (params.platform === "lab") {
    trackMeta("trackCustom", "LabOpen", {
      episode_id: params.episodeId,
      placement: params.source,
    });
  }
};

/** Called when user clicks a show-level follow link (Apple Podcasts, Spotify, YouTube, KKBOX) */
export const trackPodcastPlatformClick = (platform: string, source: string) =>
  trackEvent("podcast_platform_click", {
    podcast_platform: platform,
    click_source: source, // "home_podcast_section"
  });

/** Called when user clicks a hero featured card on the home page */
export const trackHeroCardClick = (cardId: string, position: number) =>
  trackEvent("hero_card_click", {
    hero_card_id: cardId,
    hero_card_position: position,
  });

/** Called when user opens an interactive lab from the home page */
export const trackInteractiveLabClick = (labId: string, labTitle: string, position: number) => {
  trackEvent("interactive_lab_click", {
    lab_id: labId,
    lab_title: labTitle,
    lab_position: position,
  });
  trackMeta("trackCustom", "LabOpen", {
    lab_slug: labId,
    placement: "home_explore_section",
  });
};

/**
 * Called when a home-page YouTube video starts: by a click (the YouTube player loads only after it),
 * or automatically after the previous video ended.
 * 太陽系小劇場沿用原本的事件名稱，歷史數據才能接續比較。
 */
export const trackYouTubeVideoPlay = (
  shelfId: string,
  youtubeId: string,
  videoTitle: string,
  position: number,
  trigger: "click" | "autoplay_next"
) =>
  trackEvent(shelfId === "solar-theater" ? "solar_video_play" : "youtube_video_play", {
    video_series: shelfId,
    video_id: youtubeId,
    video_title: videoTitle,
    video_position: position,
    play_trigger: trigger,
  });

/** Called when user opens a daily guide or game stage from the home learning-resources section */
export const trackLearningResourceClick = (resourceType: "guide" | "game", resourceId: string, position: number) =>
  trackEvent("learning_resource_click", {
    resource_type: resourceType,
    resource_id: resourceId,
    resource_position: position,
  });

/** Called when user opens 宇宙群島 (play.kidsci.app) from the home page */
export const trackUniverseClick = (target: string, source: string) =>
  trackEvent("universe_click", {
    universe_target: target, // island id, or "home" for the main entry
    click_source: source, // "home_universe_section" | "home_footer" | ...
  });

/** Called when TTS is triggered anywhere (e.g. SpeakLine, GlossaryCard, Auto-speak) */
export const trackTTSPlay = (contentType: string, episodeId: string) =>
  trackEvent("tts_play", {
    content_type: contentType, // Original registered name
    tts_content_type: contentType, // Backup / renamed name
    episode_id: episodeId,
  });
