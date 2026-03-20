import type { Artwork, ArtworksResponse, ArtworkSort } from '../models/Artwork';

const BASE_URL = 'https://whitney.org/api';
export const PAGE_SIZE = 30;

// Raw snake_case shapes from API
interface RawImage {
  id: number;
  url: string;
}

interface RawAttributes {
  id: number;
  tms_id: number;
  title: string;
  display_date?: string;
  accession_number?: string;
  dimensions?: string;
  medium?: string;
  department?: string;
  classification?: string;
  credit_line?: string;
  is_virtual?: boolean;
  is_portfolio?: boolean;
  edition?: string;
  description?: string;
  ai_alt_text?: string;
  alt_text?: string;
  on_view?: boolean;
  display_artist_text?: string;
  images?: RawImage[];
}

interface RawRelationshipItem {
  id: string;
  type: string;
}

interface RawArtwork {
  id: string;
  type: string;
  attributes: RawAttributes;
  relationships?: {
    artists?: { data: RawRelationshipItem[] };
  };
}

interface RawResponse {
  data: RawArtwork[];
  meta: { total: number };
  links: { prev?: string; next?: string; first?: string; last?: string };
}

function mapArtwork(raw: RawArtwork): Artwork {
  const a = raw.attributes;
  return {
    id: raw.id,
    type: raw.type,
    attributes: {
      id: a.id,
      tmsId: a.tms_id,
      title: a.title,
      displayDate: a.display_date,
      accessionNumber: a.accession_number,
      dimensions: a.dimensions,
      medium: a.medium,
      department: a.department,
      classification: a.classification,
      creditLine: a.credit_line,
      isVirtual: a.is_virtual,
      isPortfolio: a.is_portfolio,
      edition: a.edition,
      description: a.description,
      aiAltText: a.ai_alt_text,
      altText: a.alt_text,
      onView: a.on_view,
      displayArtistText: a.display_artist_text,
      images: a.images?.map(img => ({ id: img.id, url: img.url })),
    },
    relationships: raw.relationships
      ? {
          artists: raw.relationships.artists
            ? {
                data: raw.relationships.artists.data.map(r => ({
                  id: r.id,
                  type: r.type,
                })),
              }
            : undefined,
        }
      : undefined,
  };
}

// Build query string manually to keep brackets unencoded (q[s], q[title_cont])
// URLSearchParams would percent-encode '[' and ']' which may break the API
function buildQueryString(params: Record<string, string>): string {
  return Object.entries(params)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');
}

async function request(
  params: Record<string, string>,
  signal?: AbortSignal,
): Promise<ArtworksResponse> {
  const qs = buildQueryString(params);
  const url = `${BASE_URL}/artworks?${qs}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  const raw: RawResponse = await response.json();
  return {
    data: raw.data.map(mapArtwork),
    meta: { total: raw.meta.total },
    links: raw.links,
  };
}

export async function fetchArtworks(
  page: number,
  sort: ArtworkSort,
  signal?: AbortSignal,
): Promise<ArtworksResponse> {
  const params: Record<string, string> = { page: String(page) };
  if (sort !== 'default') {
    params['q[s]'] = sort;
  }
  return request(params, signal);
}

export async function searchArtworks(
  query: string,
  page: number,
  sort: ArtworkSort,
  signal?: AbortSignal,
): Promise<ArtworksResponse> {
  const params: Record<string, string> = {
    'q[title_cont]': query,
    page: String(page),
  };
  if (sort !== 'default') {
    params['q[s]'] = sort;
  }
  return request(params, signal);
}
