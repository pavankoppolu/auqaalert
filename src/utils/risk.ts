export type RiskLevel = 'Safe' | 'Caution' | 'Danger';

export interface Suggestion {
    text: string;
    icon: string;
}

interface RiskAssessment {
    level: RiskLevel;
    message: string;
    color: string;
    suggestions: Suggestion[];
}

export const analyzeHeatRisk = (feelsLikeTemp: number): RiskAssessment => {
    if (feelsLikeTemp >= 35) {
        return {
            level: 'Danger',
            message: 'Extreme heat! Stay indoors.',
            color: '#FF4444',
            suggestions: [
                { text: 'Stay indoors in air conditioning', icon: 'home' },
                { text: 'Hydrate constantly, avoid caffeine', icon: 'cup-water' },
                { text: 'Check on elderly and pets', icon: 'account-heart' },
            ]
        };
    } else if (feelsLikeTemp >= 29) {
        return {
            level: 'Caution',
            message: 'High heat. Drink water.',
            color: '#FFC107',
            suggestions: [
                { text: 'Drink water even if not thirsty', icon: 'cup-water' },
                { text: 'Wear light, loose clothing', icon: 'tshirt-crew' },
                { text: 'Take frequent breaks in shade', icon: 'umbrella' },
            ]
        };
    } else {
        return {
            level: 'Safe',
            message: 'Temperature is comfortable.',
            color: '#4CAF50',
            suggestions: [
                { text: 'Great for outdoor activities', icon: 'run' },
                { text: 'Open windows for fresh air', icon: 'window-open' },
                { text: 'Enjoy the weather!', icon: 'emoticon-happy' },
            ]
        };
    }
};

// OWM AQI: 1 = Good, 2 = Fair, 3 = Moderate, 4 = Poor, 5 = Very Poor
export const analyzeAQIRisk = (aqiIndex: number): RiskAssessment => {
    if (aqiIndex >= 4) {
        return {
            level: 'Danger',
            message: 'Air is unhealthy. Wear a mask.',
            color: '#FF4444',
            suggestions: [
                { text: 'Wear a N95/KN95 mask outdoors', icon: 'face-mask' },
                { text: 'Close windows and run effective purifiers', icon: 'window-close' },
                { text: 'Avoid all outdoor exercise', icon: 'run-fast' },
            ]
        };
    } else if (aqiIndex === 3) {
        return {
            level: 'Caution',
            message: 'Sensitive groups should reduce outdoor exertion.',
            color: '#FFC107',
            suggestions: [
                { text: 'Sensitive groups limit outdoor time', icon: 'account-alert' },
                { text: 'Close windows if coughing/sneezing', icon: 'window-close' },
                { text: 'Reduce prolonged exertion', icon: 'walk' },
            ]
        };
    } else {
        return {
            level: 'Safe',
            message: 'Air quality is good.',
            color: '#4CAF50',
            suggestions: [
                { text: 'Perfect for outdoor exercise', icon: 'bike' },
                { text: 'Ventilate your home', icon: 'window-open' },
                { text: 'Take a deep breath!', icon: 'flower' },
            ]
        };
    }
};
