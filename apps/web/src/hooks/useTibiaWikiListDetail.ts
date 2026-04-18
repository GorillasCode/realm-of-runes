import { useCallback, useEffect, useMemo, useState } from "react";
import { apiGet } from "@/services/api";

export interface TibiaWikiListDetailConfig {
  listPath: string;
  /** No trailing slash, e.g. `/api/tibiawiki/creatures` */
  detailPathPrefix: string;
  listErrorMessage: string;
  detailErrorMessage: string;
}

export function useTibiaWikiListDetail<T>({
  listPath,
  detailPathPrefix,
  listErrorMessage,
  detailErrorMessage,
}: TibiaWikiListDetailConfig) {
  const [names, setNames] = useState<string[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [detail, setDetail] = useState<T | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    setListError(null);
    try {
      const data = await apiGet<string[]>(listPath);
      setNames(Array.isArray(data) ? data : []);
    } catch (e) {
      setListError(e instanceof Error ? e.message : listErrorMessage);
      setNames([]);
    }
  }, [listPath, listErrorMessage]);

  useEffect(() => {
    loadList().finally(() => setListLoading(false));
  }, [loadList]);

  const filteredNames = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return names;
    return names.filter((n) => n.toLowerCase().includes(q));
  }, [names, search]);

  useEffect(() => {
    if (!selectedName) {
      setDetail(null);
      setDetailError(null);
      return;
    }
    let cancelled = false;
    setDetailLoading(true);
    setDetailError(null);
    setDetail(null);
    const path = `${detailPathPrefix.replace(/\/$/, "")}/${encodeURIComponent(selectedName)}`;
    apiGet<T>(path)
      .then((d) => {
        if (!cancelled) setDetail(d);
      })
      .catch((e) => {
        if (!cancelled) {
          setDetailError(
            e instanceof Error ? e.message : detailErrorMessage
          );
        }
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedName, detailPathPrefix, detailErrorMessage]);

  return {
    listLoading,
    listError,
    search,
    setSearch,
    filteredNames,
    selectedName,
    setSelectedName,
    detail,
    detailLoading,
    detailError,
  };
}
