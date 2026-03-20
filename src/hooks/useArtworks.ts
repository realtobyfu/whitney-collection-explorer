import { useCallback, useReducer, useRef } from 'react';
import {
  fetchArtworks,
  searchArtworks,
  PAGE_SIZE,
} from '../services/artworkService';
import type { Artwork, ArtworkSort } from '../models/Artwork';

interface State {
  artworks: Artwork[];
  searchText: string;
  isLoading: boolean;
  errorMessage: string | null;
  totalCount: number;
  sort: ArtworkSort;
  currentPage: number;
  currentSearchQuery: string;
}

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; artworks: Artwork[]; totalCount: number }
  | { type: 'FETCH_ERROR'; message: string }
  | { type: 'SET_SEARCH_TEXT'; text: string }
  | { type: 'SET_PAGE'; page: number }
  | { type: 'SET_SORT'; sort: ArtworkSort }
  | { type: 'SUBMIT_SEARCH'; query: string };

const initialState: State = {
  artworks: [],
  searchText: '',
  isLoading: false,
  errorMessage: null,
  totalCount: 0,
  sort: 'default',
  currentPage: 1,
  currentSearchQuery: '',
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, errorMessage: null, artworks: [] };
    case 'FETCH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        artworks: action.artworks,
        totalCount: action.totalCount,
      };
    case 'FETCH_ERROR':
      return { ...state, isLoading: false, errorMessage: action.message };
    case 'SET_SEARCH_TEXT':
      return { ...state, searchText: action.text };
    case 'SET_PAGE':
      return { ...state, currentPage: action.page };
    case 'SET_SORT':
      return { ...state, sort: action.sort, currentPage: 1 };
    case 'SUBMIT_SEARCH':
      return { ...state, currentSearchQuery: action.query, currentPage: 1 };
    default:
      return state;
  }
}

export function useArtworks() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const abortRef = useRef<AbortController | null>(null);

  const totalPages =
    state.totalCount > 0 ? Math.ceil(state.totalCount / PAGE_SIZE) : 1;
  const hasPreviousPage = state.currentPage > 1;
  const hasNextPage = state.currentPage < totalPages;

  // Always pass current values as args — never read state.* inside fetchPage
  const fetchPage = useCallback(
    async (page: number, query: string, sort: ArtworkSort) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      dispatch({ type: 'FETCH_START' });
      try {
        const response = query
          ? await searchArtworks(query, page, sort, controller.signal)
          : await fetchArtworks(page, sort, controller.signal);
        dispatch({
          type: 'FETCH_SUCCESS',
          artworks: response.data,
          totalCount: response.meta.total,
        });
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error ? err.message : 'Unknown error occurred';
        dispatch({ type: 'FETCH_ERROR', message });
      }
    },
    [],
  );

  const loadInitial = useCallback(
    (sort: ArtworkSort = 'default') => {
      dispatch({ type: 'SUBMIT_SEARCH', query: '' });
      dispatch({ type: 'SET_PAGE', page: 1 });
      fetchPage(1, '', sort);
    },
    [fetchPage],
  );

  const search = useCallback(
    (searchText: string, sort: ArtworkSort) => {
      const trimmed = searchText.trim();
      dispatch({ type: 'SUBMIT_SEARCH', query: trimmed });
      dispatch({ type: 'SET_PAGE', page: 1 });
      fetchPage(1, trimmed, sort);
    },
    [fetchPage],
  );

  const applySort = useCallback(
    (newSort: ArtworkSort, currentSearchQuery: string) => {
      dispatch({ type: 'SET_SORT', sort: newSort });
      fetchPage(1, currentSearchQuery, newSort);
    },
    [fetchPage],
  );

  const goToPage = useCallback(
    (
      page: number,
      currentPage: number,
      totalPagesCount: number,
      currentSearchQuery: string,
      sort: ArtworkSort,
    ) => {
      if (page < 1 || page > totalPagesCount || page === currentPage) {
        return;
      }
      dispatch({ type: 'SET_PAGE', page });
      fetchPage(page, currentSearchQuery, sort);
    },
    [fetchPage],
  );

  const setSearchText = useCallback((text: string) => {
    dispatch({ type: 'SET_SEARCH_TEXT', text });
  }, []);

  return {
    ...state,
    totalPages,
    hasPreviousPage,
    hasNextPage,
    setSearchText,
    loadInitial,
    search,
    applySort,
    goToPage,
  };
}
