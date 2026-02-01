import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, IconButton, useTheme } from 'react-native-paper';
import { Colors } from '../constants/theme';

import { Suggestion } from '../utils/risk';

interface RiskCardProps {
    title: string;
    value: string | number;
    unit?: string;
    riskLevel: 'Safe' | 'Caution' | 'Danger';
    riskMessage: string;
    icon: string;
    suggestions: Suggestion[];
}
const getRiskColor = (level: string) => {
    switch (level) {
        case 'Safe': return Colors.success;
        case 'Caution': return Colors.warning;
        case 'Danger': return Colors.error;
        default: return Colors.textSecondary;
    }
};

export const RiskCard: React.FC<RiskCardProps> = ({ title, value, unit, riskLevel, riskMessage, icon, suggestions }) => {
    const theme = useTheme();
    const riskColor = getRiskColor(riskLevel);
    const [expanded, setExpanded] = React.useState(false);

    return (
        <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
            <Card.Content>
                <View style={styles.header}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <IconButton icon={icon} iconColor={riskColor} size={24} style={{ margin: 0, marginRight: 8 }} />
                        <Text variant="titleMedium" style={{ color: theme.colors.onSurface }}>{title}</Text>
                    </View>
                    <IconButton
                        icon={expanded ? "chevron-up" : "chevron-down"}
                        iconColor={theme.colors.onSurface}
                        size={20}
                        onPress={() => setExpanded(!expanded)}
                    />
                </View>

                <View style={styles.valueContainer}>
                    <Text variant="displayMedium" style={{ color: theme.colors.onSurface, fontWeight: 'bold' }}>
                        {value}<Text variant="headlineSmall" style={{ color: Colors.textSecondary }}>{unit}</Text>
                    </Text>
                </View>

                <View style={[styles.riskBadge, { backgroundColor: riskColor + '20' }]}>
                    <Text style={[styles.riskText, { color: riskColor }]}>{riskLevel.toUpperCase()}</Text>
                </View>

                <Text variant="bodyLarge" style={[styles.message, { color: theme.colors.onSurface }]}>
                    {riskMessage}
                </Text>

                {expanded && (
                    <View style={styles.suggestionsContainer}>
                        {suggestions && suggestions.length > 0 && suggestions.map((item, index) => (
                            <View key={index} style={styles.suggestionRow}>
                                <IconButton icon={item.icon} size={20} iconColor={Colors.textSecondary} style={{ margin: 0, marginRight: 8 }} />
                                <Text variant="bodyMedium" style={{ color: Colors.textSecondary, flex: 1 }}>{item.text}</Text>
                            </View>
                        ))}
                    </View>
                )}
            </Card.Content>
        </Card>
    );
};

const styles = StyleSheet.create({
    card: {
        marginBottom: 16,
        borderRadius: 20,
        elevation: 4,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    valueContainer: {
        marginVertical: 8,
    },
    riskBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 8,
        marginBottom: 12,
    },
    riskText: {
        fontWeight: 'bold',
        fontSize: 12,
    },
    message: {
        marginBottom: 16,
        fontWeight: '500',
    },
    suggestionsContainer: {
        marginTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#334155', // slightly lighter border
        paddingTop: 8,
    },
    suggestionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    }
});
