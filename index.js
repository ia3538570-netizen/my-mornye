function initialize(config) {
  log.info("我的 LRCLIB 歌词源初始化");
  return true;
}

function cleanup() {}

function fetchLyrics(trackName, artistName, albumName, durationSec) {
  const params = new URLSearchParams();
  params.set("track_name", trackName);
  params.set("artist_name", artistName);
  if (albumName) params.set("album_name", albumName);
  if (durationSec > 0) params.set("duration", Math.round(durationSec));

  const url = "https://lrclib.net/api/get?" + params.toString();
  const resp = http.get(url, {});

  if (!resp.ok) {
    return null;
  }

  let data;
  try {
    data = JSON.parse(resp.body);
  } catch (e) {
    return null;
  }

  if (!data) return null;

  if (data.instrumental) {
    return {
      lines: [],
      syncType: "LINE_SYNCED",
      instrumental: true,
      plainLyrics: "",
      provider: "我的 LRCLIB 歌词源"
    };
  }

  if (data.syncedLyrics) {
    const lines = [];
    const rawLines = data.syncedLyrics.split("\n");

    for (const raw of rawLines) {
      const match = raw.match(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\](.*)/);
      if (!match) continue;

      const minutes = parseInt(match[1], 10);
      const seconds = parseInt(match[2], 10);
      const frac = match[3] ? parseInt(match[3].padEnd(3, "0"), 10) : 0;
      const startTimeMs = minutes * 60000 + seconds * 1000 + frac;
      const words = match[4].trim();

      lines.push({
        startTimeMs: startTimeMs,
        words: words,
        endTimeMs: 0
      });
    }

    if (lines.length > 0) {
      return {
        lines: lines,
        syncType: "LINE_SYNCED",
        instrumental: false,
        plainLyrics: "",
        provider: "我的 LRCLIB 歌词源"
      };
    }
  }

  if (data.plainLyrics) {
    return {
      lines: [],
      syncType: "UNSYNCED",
      instrumental: false,
      plainLyrics: data.plainLyrics,
      provider: "我的 LRCLIB 歌词源"
    };
  }

  return null;
}

registerExtension({
  initialize: initialize,
  cleanup: cleanup,
  fetchLyrics: fetchLyrics
});
