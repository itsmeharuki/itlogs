/**
 * Hook for cascading Philippine address dropdowns backed by the backend PSGC API.
 */

import { useCallback, useEffect, useState } from 'react';
import {
    regions as regionsRoute,
    provinces as provincesRoute,
    cities as citiesRoute,
} from '@/routes/address';

type GeoItem = { code: string; name: string };

type AddressState = {
    regions: GeoItem[];
    provinces: GeoItem[];
    cities: GeoItem[];
    loading: {
        regions: boolean;
        provinces: boolean;
        cities: boolean;
    };
};

const JSON_HEADERS = { Accept: 'application/json' };

export function usePhilippineAddress() {
    const [state, setState] = useState<AddressState>({
        regions: [],
        provinces: [],
        cities: [],
        loading: { regions: true, provinces: false, cities: false },
    });

    // Load all regions on mount
    useEffect(() => {
        let cancelled = false;

        fetch(regionsRoute().url, { headers: JSON_HEADERS })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}`);
                }

                return res.json();
            })
            .then((data: GeoItem[]) => {
                if (!cancelled) {
                    setState((prev) => ({
                        ...prev,
                        regions: data,
                        loading: { ...prev.loading, regions: false },
                    }));
                }
            })
            .catch((err) => {
                console.error('[address] Failed to load regions:', err);

                if (!cancelled) {
                    setState((prev) => ({
                        ...prev,
                        loading: { ...prev.loading, regions: false },
                    }));
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const fetchProvinces = useCallback((regionCode: string) => {
        setState((prev) => ({
            ...prev,
            provinces: [],
            cities: [],
            loading: { ...prev.loading, provinces: true, cities: false },
        }));

        fetch(provincesRoute(regionCode).url, { headers: JSON_HEADERS })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}`);
                }

                return res.json();
            })
            .then((data: GeoItem[]) => {
                setState((prev) => ({
                    ...prev,
                    provinces: data,
                    loading: { ...prev.loading, provinces: false },
                }));
            })
            .catch((err) => {
                console.error('[address] Failed to load provinces:', err);
                setState((prev) => ({
                    ...prev,
                    loading: { ...prev.loading, provinces: false },
                }));
            });
    }, []);

    const fetchCities = useCallback(
        (regionCode: string, provinceCode: string) => {
            setState((prev) => ({
                ...prev,
                cities: [],
                loading: { ...prev.loading, cities: true },
            }));

            fetch(citiesRoute({ regionCode, provinceCode }).url, {
                headers: JSON_HEADERS,
            })
                .then((res) => {
                    if (!res.ok) {
                        throw new Error(`HTTP ${res.status}`);
                    }

                    return res.json();
                })
                .then((data: GeoItem[]) => {
                    setState((prev) => ({
                        ...prev,
                        cities: data,
                        loading: { ...prev.loading, cities: false },
                    }));
                })
                .catch((err) => {
                    console.error('[address] Failed to load cities:', err);
                    setState((prev) => ({
                        ...prev,
                        loading: { ...prev.loading, cities: false },
                    }));
                });
        },
        [],
    );

    const reset = useCallback(() => {
        setState((prev) => ({
            ...prev,
            provinces: [],
            cities: [],
            loading: { ...prev.loading, provinces: false, cities: false },
        }));
    }, []);

    return {
        regions: state.regions,
        provinces: state.provinces,
        cities: state.cities,
        loading: state.loading,
        fetchProvinces,
        fetchCities,
        reset,
    };
}
