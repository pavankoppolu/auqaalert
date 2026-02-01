import * as Location from 'expo-location';

export interface LocationData {
    latitude: number;
    longitude: number;
    city?: string;
}

export const getCurrentLocation = async (): Promise<LocationData | null> => {
    try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            console.warn('Location permission denied');
            return null;
        }

        const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
        });

        // Optional: Reverse geocoding for city name
        const reverseGeocode = await Location.reverseGeocodeAsync({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
        });

        const city = reverseGeocode[0]?.city || reverseGeocode[0]?.region || 'Unknown Location';

        return {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            city,
        };
    } catch (error) {
        console.error('Error getting location:', error);
        return null;
    }
};
