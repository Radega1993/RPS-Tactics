import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DATA_FILE = join(__dirname, '../data/telemetry.json');

// Inicializar archivo si no existe
function initDataFile() {
    if (!existsSync(DATA_FILE)) {
        const initialData = {
            games: [],
            cardStats: {},
            nuclearUsage: 0,
            totalGames: 0,
            totalPlayers: 0,
            averageScore: 0,
            averageDuration: 0,
            lastUpdated: new Date().toISOString()
        };

        // Crear directorio si no existe
        const dataDir = join(__dirname, '../data');
        if (!existsSync(dataDir)) {
            try {
                mkdirSync(dataDir, { recursive: true });
            } catch (err) {
                // Ya existe o no se puede crear
                console.warn('No se pudo crear directorio de datos:', err.message);
            }
        }

        writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
    }
}

// Leer datos
function readData() {
    initDataFile();
    try {
        const data = readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error leyendo telemetría:', error);
        return {
            games: [],
            cardStats: {},
            nuclearUsage: 0,
            totalGames: 0,
            totalPlayers: 0,
            averageScore: 0,
            averageDuration: 0,
            lastUpdated: new Date().toISOString()
        };
    }
}

// Guardar datos
function saveData(data) {
    try {
        writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error guardando telemetría:', error);
    }
}

export class TelemetryManager {
    static recordGame(gameData) {
        const data = readData();

        // Agregar nueva partida
        data.games.push({
            id: `game_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date().toISOString(),
            ...gameData
        });

        // Actualizar estadísticas agregadas
        data.totalGames = data.games.length;
        data.totalPlayers += gameData.playerCount || 0;

        // Calcular promedio de puntuación
        const allScores = data.games.flatMap(g =>
            g.players?.map(p => p.points) || []
        );
        data.averageScore = allScores.length > 0
            ? allScores.reduce((a, b) => a + b, 0) / allScores.length
            : 0;

        // Calcular promedio de duración
        const durations = data.games
            .filter(g => g.duration)
            .map(g => g.duration);
        data.averageDuration = durations.length > 0
            ? durations.reduce((a, b) => a + b, 0) / durations.length
            : 0;

        // Actualizar estadísticas de cartas
        if (gameData.cardUsage) {
            for (const [cardId, usage] of Object.entries(gameData.cardUsage)) {
                if (!data.cardStats[cardId]) {
                    data.cardStats[cardId] = {
                        id: cardId,
                        name: usage.name || cardId,
                        timesPlayed: 0,
                        timesWon: 0,
                        winRate: 0,
                        totalPoints: 0,
                        averagePoints: 0
                    };
                }

                data.cardStats[cardId].timesPlayed += usage.played || 0;
                data.cardStats[cardId].timesWon += usage.won || 0;
                data.cardStats[cardId].totalPoints += usage.points || 0;

                // Calcular win rate
                if (data.cardStats[cardId].timesPlayed > 0) {
                    data.cardStats[cardId].winRate =
                        Math.round((data.cardStats[cardId].timesWon / data.cardStats[cardId].timesPlayed) * 100 * 100) / 100;
                }

                // Calcular promedio de puntos
                if (data.cardStats[cardId].timesWon > 0) {
                    data.cardStats[cardId].averagePoints =
                        Math.round((data.cardStats[cardId].totalPoints / data.cardStats[cardId].timesWon) * 100) / 100;
                }
            }
        }

        // Actualizar uso de Nuclear
        if (gameData.nuclearUsed) {
            data.nuclearUsage += gameData.nuclearUsed;
        }

        data.lastUpdated = new Date().toISOString();

        saveData(data);
        return data;
    }

    static getStats() {
        const data = readData();

        // Calcular estadísticas adicionales
        const recentGames = data.games.slice(-50); // Últimas 50 partidas

        // Top cartas más usadas
        const topCards = Object.values(data.cardStats)
            .sort((a, b) => b.timesPlayed - a.timesPlayed)
            .slice(0, 10);

        // Top cartas con mejor win rate (mínimo 5 usos)
        const topWinRateCards = Object.values(data.cardStats)
            .filter(c => c.timesPlayed >= 5)
            .sort((a, b) => b.winRate - a.winRate)
            .slice(0, 10);

        // Distribución de puntuaciones
        const allScores = data.games.flatMap(g =>
            g.players?.map(p => p.points) || []
        );
        const scoreDistribution = {
            '0-2': allScores.filter(s => s >= 0 && s <= 2).length,
            '3-5': allScores.filter(s => s >= 3 && s <= 5).length,
            '6-8': allScores.filter(s => s >= 6 && s <= 8).length,
            '9-11': allScores.filter(s => s >= 9 && s <= 11).length,
            '12+': allScores.filter(s => s >= 12).length
        };

        return {
            summary: {
                totalGames: data.totalGames,
                totalPlayers: data.totalPlayers,
                averageScore: Math.round(data.averageScore * 100) / 100,
                averageDuration: Math.round(data.averageDuration * 100) / 100,
                nuclearUsage: data.nuclearUsage,
                nuclearUsageRate: data.totalGames > 0
                    ? Math.round((data.nuclearUsage / data.totalGames) * 100 * 100) / 100
                    : 0,
                lastUpdated: data.lastUpdated
            },
            cardStats: data.cardStats,
            topCards,
            topWinRateCards,
            scoreDistribution,
            recentGames: recentGames.map(g => ({
                id: g.id,
                timestamp: g.timestamp,
                playerCount: g.playerCount,
                winner: g.winner,
                duration: g.duration,
                nuclearUsed: g.nuclearUsed || false
            }))
        };
    }

    static reset() {
        const initialData = {
            games: [],
            cardStats: {},
            nuclearUsage: 0,
            totalGames: 0,
            totalPlayers: 0,
            averageScore: 0,
            averageDuration: 0,
            lastUpdated: new Date().toISOString()
        };
        saveData(initialData);
        return initialData;
    }
}

