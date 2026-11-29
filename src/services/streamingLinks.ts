/**
 * Maps a streaming provider's name to its web URL. On a phone, tapping a link
 * to one of these domains opens the native app instead of the browser if it's
 * installed (iOS Universal Links / Android App Links) — otherwise it opens the
 * site. Not every provider supports this, so some will just open the website.
 */
const SERVICE_URLS: Record<string, string> = {
  netflix: 'https://www.netflix.com/',
  disneyplus: 'https://www.disneyplus.com/',
  amazonprimevideo: 'https://www.amazon.com/gp/video/storefront',
  primevideo: 'https://www.amazon.com/gp/video/storefront',
  stan: 'https://www.stan.com.au/',
  binge: 'https://binge.com.au/',
  foxtelnow: 'https://www.foxtel.com.au/now',
  paramountplus: 'https://www.paramountplus.com/',
  hbomax: 'https://play.max.com/',
  max: 'https://play.max.com/',
  lionsgateplus: 'https://www.lionsgateplus.com/',
  appletvplus: 'https://tv.apple.com/',
  appletv: 'https://tv.apple.com/',
  hulu: 'https://www.hulu.com/',
  peacock: 'https://www.peacocktv.com/',
  youtube: 'https://www.youtube.com/',
  youtubetv: 'https://tv.youtube.com/',
  crunchyroll: 'https://www.crunchyroll.com/',
  fubotv: 'https://www.fubo.tv/',
  britbox: 'https://www.britbox.com/',
  abciview: 'https://iview.abc.net.au/',
  iview: 'https://iview.abc.net.au/',
  sbsondemand: 'https://www.sbs.com.au/ondemand/',
  tenplay: 'https://10play.com.au/',
  plex: 'https://watch.plex.tv/',
  tubi: 'https://tubitv.com/',
}

function normalizeServiceKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\+/g, 'plus')
    .replace(/[^a-z0-9]/g, '')
}

/** Returns a URL for the given provider name, if one is known. */
export function getServiceUrl(name: string): string | undefined {
  return SERVICE_URLS[normalizeServiceKey(name)]
}
