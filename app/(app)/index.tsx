import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Platform, Dimensions } from 'react-native';
import { Text, ActivityIndicator, Button, useTheme, Searchbar, IconButton, Menu, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

// Services & Utils
import { getCurrentLocation, LocationData } from '../../src/services/location';
import { getWeatherData, getAirPollution, getCityNameFromCoordinates, searchCity, WeatherData, PollutionData, GeoLocation } from '../../src/services/weather';
import { analyzeHeatRisk, analyzeAQIRisk, RiskLevel } from '../../src/utils/risk';
import { Colors } from '../../src/constants/theme';
import { RiskCard } from '../../src/components/RiskCard';

export default function Dashboard() {
    const theme = useTheme();
    const [location, setLocation] = useState<LocationData | null>(null);
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [pollution, setPollution] = useState<PollutionData | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [permissionDenied, setPermissionDenied] = useState(false);

    // Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchResults, setSearchResults] = useState<GeoLocation[]>([]);
    const [searchVisible, setSearchVisible] = useState(false);

    const fetchData = useCallback(async (customLoc?: LocationData) => {
        setError(null);
        const targetLoc = customLoc || location;

        // Initial load logic
        if (!refreshing && !targetLoc && !customLoc) setLoading(true);

        try {
            let loc = targetLoc;

            // 1. Get Location (if not provided/cached)
            if (!loc) {
                loc = await getCurrentLocation();
                if (!loc) {
                    setPermissionDenied(true);
                    setLoading(false);
                    setRefreshing(false);
                    return;
                }
                setPermissionDenied(false);
                setLocation(loc);
            }

            // 2. Fetch Data in Parallel
            const [weatherData, pollutionData, cityName] = await Promise.all([
                getWeatherData(loc.latitude, loc.longitude, refreshing),
                getAirPollution(loc.latitude, loc.longitude, refreshing),
                !loc.city || loc.city === 'Unknown Location'
                    ? getCityNameFromCoordinates(loc.latitude, loc.longitude)
                    : Promise.resolve(null)
            ]);

            if (cityName) {
                // Update location city name if we fetched a better one
                setLocation(prev => prev ? ({ ...prev, city: cityName }) : { ...loc, city: cityName });
            } else if (customLoc) {
                // Ensure custom location state is set
                setLocation(customLoc);
            }

            if (!weatherData) throw new Error('Failed to fetch weather data');
            setWeather(weatherData);
            setPollution(pollutionData);

        } catch (err) {
            console.error(err);
            setError('Failed to load data. Please check your connection.');
        } finally {
            setLoading(false);
            setRefreshing(false);
            setIsSearching(false);
        }
    }, [refreshing, location]);

    // Initial Load
    useEffect(() => {
        if (!location) fetchData();
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchData();
    }, [fetchData]);

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        setIsSearching(true);
        const results = await searchCity(searchQuery);
        if (results) {
            setSearchResults(results);
        }
        setIsSearching(false);
    };

    const selectCity = (city: GeoLocation) => {
        const newLoc: LocationData = {
            latitude: city.lat,
            longitude: city.lon,
            city: city.name,
        };
        setLocation(newLoc);
        setSearchVisible(false);
        setSearchQuery('');
        setSearchResults([]);
        setLoading(true);
        fetchData(newLoc);
    };

    // --- RENDER STATES ---

    if (loading && !weather) {
        return (
            <View style={[styles.centerContainer, { backgroundColor: theme.colors.background }]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={{ marginTop: 16, color: theme.colors.onSurface }}>Updating sensors...</Text>
            </View>
        );
    }

    // Permission handling... (keep existing if needed, but search allows bypass)
    if (permissionDenied && !weather) {
        // Allow user to search if permission denied
        return (
            <View style={[styles.centerContainer, { backgroundColor: theme.colors.background, padding: 32 }]}>
                <Text variant="headlineMedium" style={{ color: theme.colors.primary, marginBottom: 16 }}>Aura Alert</Text>
                <Text style={{ color: theme.colors.onSurface, textAlign: 'center', marginBottom: 24 }}>
                    Location access denied. Please search for a city manually.
                </Text>
                <Button mode="contained" onPress={() => setPermissionDenied(false)}>
                    Go to Search
                </Button>
                <Button mode="text" onPress={() => fetchData()} style={{ marginTop: 16 }}>
                    Retry Permission
                </Button>
            </View>
        );
    }

    // --- DATA PROCESSING ---
    const currentTemp = Math.round(weather?.current?.temp || 0);
    const feelsLike = Math.round(weather?.current?.feels_like || 0);
    const aqiIndex = pollution?.list[0]?.main?.aqi || 1;

    const heatRisk = analyzeHeatRisk(feelsLike);
    const aqiRisk = analyzeAQIRisk(aqiIndex);

    const containerWidth = Dimensions.get('window').width > 600 ? 600 : '100%';

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background, alignItems: 'center' }}>
            <StatusBar style="light" />
            <View style={{ width: containerWidth, flex: 1 }}>

                {/* Header with Search */}
                <View style={styles.headerBar}>
                    {searchVisible ? (
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                            <Searchbar
                                placeholder="Search City..."
                                onChangeText={setSearchQuery}
                                value={searchQuery}
                                onSubmitEditing={handleSearch}
                                loading={isSearching}
                                style={{ flex: 1, backgroundColor: theme.colors.surface }}
                                autoFocus
                                icon="arrow-left"
                                onIconPress={() => setSearchVisible(false)}
                            />
                        </View>
                    ) : (
                        <>
                            <View>
                                <Text variant="headlineSmall" style={{ fontWeight: 'bold', color: theme.colors.primary }}>Aura Alert</Text>
                                <Text variant="labelLarge" style={{ color: Colors.textSecondary }}>
                                    {location?.city || 'Unknown Location'}
                                </Text>
                            </View>
                            <IconButton icon="magnify" iconColor={theme.colors.onSurface} onPress={() => setSearchVisible(true)} />
                        </>
                    )}
                </View>

                {/* Search Results Dropdown (Simple overlay) */}
                {searchVisible && searchResults.length > 0 && (
                    <View style={[styles.searchResults, { backgroundColor: theme.colors.surface }]}>
                        <ScrollView keyboardShouldPersistTaps="handled">
                            {searchResults.map((city, index) => (
                                <React.Fragment key={`${city.lat}-${index}`}>
                                    <Button
                                        mode="text"
                                        contentStyle={{ justifyContent: 'flex-start' }}
                                        labelStyle={{ color: theme.colors.onSurface }}
                                        onPress={() => selectCity(city)}
                                    >
                                        {city.name}, {city.state ? `${city.state}, ` : ''}{city.country}
                                    </Button>
                                    <Divider />
                                </React.Fragment>
                            ))}
                        </ScrollView>
                    </View>
                )}

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />
                    }
                >
                    <Text variant="titleMedium" style={{ color: Colors.textSecondary, marginBottom: 16, textAlign: 'right' }}>
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', hour: 'numeric', minute: 'numeric' })}
                    </Text>

                    {/* AQI Card */}
                    <RiskCard
                        title="Air Quality"
                        value={`Index ${aqiIndex}`}
                        unit="/ 5"
                        riskLevel={aqiRisk.level}
                        riskMessage={aqiRisk.message}
                        icon="weather-windy"
                        suggestions={aqiRisk.suggestions}
                    />

                    {/* Heat Card */}
                    <RiskCard
                        title="Heat Index"
                        value={feelsLike}
                        unit="°C"
                        riskLevel={heatRisk.level}
                        riskMessage={heatRisk.message}
                        icon="white-balance-sunny"
                        suggestions={heatRisk.suggestions}
                    />

                    {/* Footer */}
                    <Text style={{ textAlign: 'center', marginTop: 32, color: Colors.textSecondary, opacity: 0.5 }}>
                        Powered by OpenWeather
                    </Text>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 16,
        zIndex: 10,
    },
    scrollContent: {
        padding: 24,
        paddingTop: 8,
    },
    searchResults: {
        position: 'absolute',
        top: 80,
        left: 24,
        right: 24,
        maxHeight: 200,
        borderRadius: 8,
        elevation: 5,
        zIndex: 20,
        borderWidth: 1,
        borderColor: '#334155'
    }
});
