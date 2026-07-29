import { useState, useEffect, useCallback } from 'react';
import { fetchTrials } from '../services/trialsApi';
import { fetchTrialsFromCtGov, checkBackend } from '../services/ctgovDirect';
import useStore from '../store';

/**
 * Hook to fetch and manage the trials list with filters.
 * Falls back to direct ClinicalTrials.gov API fetch when the backend is unavailable.
 */
export function useTrials() {
  const filters = useStore((s) => s.filters);
  const setTrials = useStore((s) => s.setTrials);
  const setTrialsLoading = useStore((s) => s.setTrialsLoading);
  const setTrialsError = useStore((s) => s.setTrialsError);
  const trials = useStore((s) => s.trials);
  const total = useStore((s) => s.trialsTotal);
  const page = useStore((s) => s.trialsPage);
  const pageSize = useStore((s) => s.trialsPageSize);
  const loading = useStore((s) => s.trialsLoading);
  const error = useStore((s) => s.trialsError);

  const load = useCallback(async () => {
    setTrialsLoading(true);
    setTrialsError(null);
    try {
      const backendUp = await checkBackend();

      if (backendUp) {
        // Use the backend API
        const params = {};
        Object.entries(filters).forEach(([k, v]) => {
          if (v !== '' && v != null) params[k] = v;
        });
        const data = await fetchTrials(params);
        setTrials(data);
      } else {
        // Fallback: fetch directly and do client-side filtering
        const allTrials = await fetchTrialsFromCtGov();
        let filtered = [...allTrials];

        // Apply filters client-side
        if (filters.q) {
          const q = filters.q.toLowerCase();
          filtered = filtered.filter(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              t.sponsorName?.toLowerCase().includes(q) ||
              t.conditions.some((c) => c.toLowerCase().includes(q))
          );
        }
        if (filters.status) {
          filtered = filtered.filter((t) => t.status === filters.status);
        }
        if (filters.phase) {
          filtered = filtered.filter((t) => t.phases.includes(filters.phase));
        }
        if (filters.condition) {
          const cond = filters.condition.toLowerCase();
          filtered = filtered.filter((t) =>
            t.conditions.some((c) => c.toLowerCase().includes(cond))
          );
        }

        // Sort
        if (filters.sort === 'enrollment') {
          filtered.sort((a, b) => (b.enrollment || 0) - (a.enrollment || 0));
        } else if (filters.sort === 'title') {
          filtered.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        } else {
          filtered.sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''));
        }

        // Paginate
        const pg = filters.page || 1;
        const ps = filters.pageSize || 20;
        const start = (pg - 1) * ps;
        const pageData = filtered.slice(start, start + ps);

        setTrials({
          data: pageData,
          total: filtered.length,
          page: pg,
          pageSize: ps,
        });
      }
    } catch (err) {
      setTrialsError(err.message || 'Failed to load trials');
    } finally {
      setTrialsLoading(false);
    }
  }, [filters, setTrials, setTrialsLoading, setTrialsError]);

  useEffect(() => {
    load();
  }, [load]);

  return { trials, total, page, pageSize, loading, error, reload: load };
}
