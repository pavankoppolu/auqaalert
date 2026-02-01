import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_KEY = process.env.EXPO_PUBLIC_OWM_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/3.0'; // One Call
const POLLUTION_URL = 'https://api.openweathermap.org/data/2.5'; // Air Pollution

const CACHE_DURATION = 15 * 60 * 1000; // 15 Minutes
const WEATHER_CACHE_KEY = 'weather_cache';
const POLLUTION_CACHE_KEY = 'pollution_cache';

// OneCall Response interface (simplified for MVP)
export interface WeatherData {
    current: {
        temp: number;
        feels_like: number;
        humidity: number;
    };
}

export interface PollutionData {
    list: {
        main: {
            aqi: number;
        };
        components: {
            pm2_5: number;
            pm10: number;
        };
    }[];
}

const getCachedData = async (key: string, lat: number, lon: number) => {
    try {
        const json = await AsyncStorage.getItem(key);
        if (!json) return null;
        const { data, timestamp, lat: cachedLat, lon: cachedLon } = JSON.parse(json);

        // precise check or rounded check? OWM coords might vary slightly.
        // using simple equality or small epsilon. For keys, let's just check strict equality 
        // if we store exactly what we passed.

        if (cachedLat !== lat || cachedLon !== lon) return null; // Location mismatch

        if (Date.now() - timestamp < CACHE_DURATION) {
            return data;
        }
        return null; // Expired
    } catch (e) {
        return null;
    }
};

const setCachedData = async (key: string, data: any, lat: number, lon: number) => {
    try {
        await AsyncStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now(), lat, lon }));
    } catch (e) {
        console.error('Cache save error', e);
    }
};

export const getWeatherData = async (lat: number, lon: number, forceRefresh = false): Promise<WeatherData | null> => {
    if (!forceRefresh) {
        // Pass lat/lon to validate cache
        const cached = await getCachedData(WEATHER_CACHE_KEY, lat, lon);
        if (cached) return cached;
    }

    if (!API_KEY) {
        console.error('API Key missing');
        return null;
    }

    try {
        const response = await axios.get(`${BASE_URL}/onecall`, {
            params: {
                lat,
                lon,
                exclude: 'minutely,hourly,daily,alerts',
                units: 'metric',
                appid: API_KEY,
            },
        });
        setCachedData(WEATHER_CACHE_KEY, response.data, lat, lon);
        return response.data;
    } catch (error) {
        console.error('Error fetching weather:', error);
        // Return stale cache if available on error
        const stale = await AsyncStorage.getItem(WEATHER_CACHE_KEY);
        if (stale) return JSON.parse(stale).data;
        return null;
    }
};

export const getAirPollution = async (lat: number, lon: number, forceRefresh = false): Promise<PollutionData | null> => {
    if (!forceRefresh) {
        const cached = await getCachedData(POLLUTION_CACHE_KEY, lat, lon);
        if (cached) return cached;
    }

    if (!API_KEY) return null;

    try {
        const response = await axios.get(`${POLLUTION_URL}/air_pollution`, {
            params: {
                lat,
                lon,
                appid: API_KEY,
            },
        });
        setCachedData(POLLUTION_CACHE_KEY, response.data, lat, lon);
        return response.data;
    } catch (error) {
        console.error('Error fetching pollution:', error);
        // Return stale cache if available on error
        const stale = await AsyncStorage.getItem(POLLUTION_CACHE_KEY);
        if (stale) return JSON.parse(stale).data;
        return null;
    }
};

export const getCityNameFromCoordinates = async (lat: number, lon: number): Promise<string | null> => {
    if (!API_KEY) return null;
    // Use OWM Geo API
    const GEO_URL = 'https://api.openweathermap.org/geo/1.0/reverse';
    try {
        const response = await axios.get(GEO_URL, {
            params: {
                lat,
                lon,
                limit: 1,
                appid: API_KEY,
            },
        });
        if (Array.isArray(response.data) && response.data.length > 0) {
            return response.data[0].name;
        }
        return null;
    } catch (error) {
        console.warn('Error fetching city name:', error);
        return null;
    }
};

export interface GeoLocation {
    name: string;
    lat: number;
    lon: number;
    country: string;
    state?: string;
}

export const searchCity = async (query: string): Promise<GeoLocation[] | null> => {
    if (!API_KEY) return null;
    const GEO_URL = 'https://api.openweathermap.org/geo/1.0/direct';
    try {
        const response = await axios.get(GEO_URL, {
            params: {
                q: query,
                limit: 5,
                appid: API_KEY,
            },
        });
        return response.data;
    } catch (error) {
        console.warn('Error searching city:', error);
        return null;
    }
};
