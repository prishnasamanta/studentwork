import { useCallback, useEffect, useRef, useState } from "react";
import api from "@/lib/api";

/**
 * Reusable fetch hook backed by axios.
 * Returns { data, loading, error, refetch }.
 *
 * @param {string|null} url   - relative path beginning with `/` (e.g. `/students`).
 *                              If null/empty, the hook will not fetch automatically.
 * @param {object} [options]  - { method, params, body, immediate, deps }
 */
export default function useFetch(url, options = {}) {
    const {
        method = "GET",
        params,
        body,
        immediate = true,
        deps = [],
    } = options;

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(Boolean(url) && immediate);
    const [error, setError] = useState(null);
    const cancelRef = useRef(null);

    const run = useCallback(
        async (overrides = {}) => {
            if (!url && !overrides.url) return;
            setLoading(true);
            setError(null);
            const controller = new AbortController();
            cancelRef.current = controller;
            try {
                const res = await api.request({
                    url: overrides.url ?? url,
                    method: overrides.method ?? method,
                    params: overrides.params ?? params,
                    data: overrides.body ?? body,
                    signal: controller.signal,
                });
                setData(res.data);
                return res.data;
            } catch (err) {
                if (err.name === "CanceledError") return;
                const message =
                    err.response?.data?.detail ||
                    err.response?.data?.message ||
                    err.message ||
                    "Something went wrong";
                setError(message);
                throw err;
            } finally {
                setLoading(false);
            }
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [url, method, JSON.stringify(params), JSON.stringify(body)],
    );

    useEffect(() => {
        if (url && immediate) {
            run();
        }
        return () => {
            if (cancelRef.current) cancelRef.current.abort();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [url, immediate, ...deps]);

    return { data, loading, error, refetch: run, setData };
}
