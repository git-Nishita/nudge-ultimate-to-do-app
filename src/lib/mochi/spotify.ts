export interface LofiStation {
  id: string;
  label: string;
  emoji: string;
  uri: string; // "playlist/<id>" style path
}

export const LOFI_STATIONS: LofiStation[] = [
  { id: "lofi-beats", label: "lofi beats", emoji: "🎧", uri: "playlist/37i9dQZF1DWWQRwui0ExPn" },
  { id: "study", label: "Chill study", emoji: "📚", uri: "playlist/37i9dQZF1DX8Uebhn9wzrS" },
  { id: "cafe", label: "Lofi café", emoji: "☕", uri: "playlist/37i9dQZF1DX9RwfGbeGQwP" },
  { id: "piano", label: "Peaceful piano", emoji: "🎹", uri: "playlist/37i9dQZF1DX4sWSpwq3LiO" },
  { id: "slow", label: "Slow living", emoji: "🌿", uri: "playlist/37i9dQZF1DXc8kgYqQLMfH" },
];

const KINDS = "playlist|album|track|episode|show|artist";

/** Turn a pasted Spotify link or URI into "kind/id", or null if it isn't one. */
export function parseSpotifyLink(input: string): string | null {
  const s = input.trim();
  const web = new RegExp(`^https?://open\\.spotify\\.com/(?:intl-[a-z-]+/)?(?:embed/)?(${KINDS})/([A-Za-z0-9]{10,})`).exec(s);
  if (web) return `${web[1]}/${web[2]}`;
  const uri = new RegExp(`^spotify:(${KINDS}):([A-Za-z0-9]{10,})$`).exec(s);
  if (uri) return `${uri[1]}/${uri[2]}`;
  return null;
}

/** True for a "kind/id" path such as "playlist/37i9dQZF1DWWQRwui0ExPn". */
export function isSpotifyPath(uri: string): boolean {
  return new RegExp(`^(${KINDS})/[A-Za-z0-9]{10,}$`).test(uri);
}

export function embedUrl(rawUri: string, dark: boolean): string {
  const uri = isSpotifyPath(rawUri) ? rawUri : (LOFI_STATIONS[0]?.uri ?? "playlist/37i9dQZF1DWWQRwui0ExPn");
  return `https://open.spotify.com/embed/${uri}?utm_source=generator${dark ? "&theme=0" : ""}`;
}
