import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for fetching paginated API data with search and filters.
 */
export const useFetch = (fetchFn, deps = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refetch = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchFn(params);
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [fetchFn]);

  useEffect(() => {
    refetch();
  }, deps);

  return { data, loading, error, refetch };
};

export default useFetch;
