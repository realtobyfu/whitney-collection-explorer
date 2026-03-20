export type ArtworkSort =
  | 'default'
  | 'title asc'
  | 'title desc'
  | 'sort_date asc'
  | 'sort_date desc'
  | 'RANDOM()';

export const SORT_OPTIONS: { value: ArtworkSort; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'title asc', label: 'Title A–Z' },
  { value: 'title desc', label: 'Title Z–A' },
  { value: 'sort_date asc', label: 'Date Ascending' },
  { value: 'sort_date desc', label: 'Date Descending' },
  { value: 'RANDOM()', label: 'Random' },
];

export interface ArtworkImage {
  id: number;
  url: string;
}

export interface ArtworkAttributes {
  id: number;
  tmsId: number;
  title: string;
  displayDate?: string;
  accessionNumber?: string;
  dimensions?: string;
  medium?: string;
  department?: string;
  classification?: string;
  creditLine?: string;
  isVirtual?: boolean;
  isPortfolio?: boolean;
  edition?: string;
  description?: string;
  aiAltText?: string;
  altText?: string;
  onView?: boolean;
  displayArtistText?: string;
  images?: ArtworkImage[];
}

export interface RelationshipItem {
  id: string;
  type: string;
}

export interface RelationshipData {
  data: RelationshipItem[];
}

export interface ArtworkRelationships {
  artists?: RelationshipData;
}

export interface Artwork {
  id: string;
  type: string;
  attributes: ArtworkAttributes;
  relationships?: ArtworkRelationships;
}

export interface ResponseMeta {
  total: number;
}

export interface PaginationLinks {
  prev?: string;
  next?: string;
  first?: string;
  last?: string;
}

export interface ArtworksResponse {
  data: Artwork[];
  meta: ResponseMeta;
  links: PaginationLinks;
}
