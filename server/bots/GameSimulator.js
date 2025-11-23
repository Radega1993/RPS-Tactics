import { GameEngine } from '../game/GameEngine.js';
import { BotPlayer } from './BotPlayer.js';

/**
 * Simulador de partidas para testing automático
 */
export class GameSimulator {
    constructor() {
        this.results = [];
    }

    /**
     * Simula una partida con bots
     * @param {number} numPlayers - Número de jugadores (2-5)
     * @param {Array<string>} strategies - Estrategias para cada bot (opcional)
     * @returns {Object} Resultado de la partida
     */
    async simulateGame(numPlayers = 2, strategies = null) {
        // Crear bots con estrategias
        const botStrategies = strategies || this.generateStrategies(numPlayers);
        const bots = [];

        for (let i = 0; i < numPlayers; i++) {
            const strategy = botStrategies[i] || 'random';
            bots.push(new BotPlayer(`Bot ${i + 1} (${strategy})`, strategy));
        }

        // Crear jugadores para el GameEngine
        const players = bots.map(bot => ({
            id: bot.id,
            name: bot.name
        }));

        // Crear el juego
        const gameEngine = new GameEngine(players);

        // Simular la partida
        const startTime = Date.now();
        let round = 0;
        const maxRounds = 5;

        try {
            let iterations = 0;
            const maxIterations = 200; // Límite de seguridad

            while (gameEngine.round <= maxRounds && !gameEngine.winner && iterations < maxIterations) {
                iterations++;
                round = gameEngine.round;
                const currentPhase = gameEngine.phase;

                // Fase de Acción
                if (currentPhase === 'action') {
                    const currentPlayer = gameEngine.players[gameEngine.currentActionPlayerIndex];
                    const bot = bots.find(b => b.id === currentPlayer.id);

                    if (bot) {
                        const playerState = gameEngine.getPlayerState(bot.id);
                        const publicState = gameEngine.getPublicState();
                        const action = bot.decideAction(publicState, playerState);

                        const result = gameEngine.handleAction(bot.id, action.action, action);
                        if (!result.success) {
                            // Si falla, intentar robar carta
                            gameEngine.handleAction(bot.id, 'draw-card', {});
                        }
                    } else {
                        // Si no hay bot, avanzar manualmente
                        gameEngine.nextActionPlayer();
                    }

                    await this.sleep(5);
                    continue;
                }

                // Fase de Selección
                if (currentPhase === 'selection') {
                    let allSelected = true;

                    for (const bot of bots) {
                        if (!gameEngine.selectedCards.has(bot.id)) {
                            allSelected = false;
                            const playerState = gameEngine.getPlayerState(bot.id);
                            const publicState = gameEngine.getPublicState();

                            const cardId = bot.decideCardSelection(playerState, publicState);
                            if (cardId) {
                                const result = gameEngine.handleAction(bot.id, 'select-card', { cardId });
                                if (!result.success) {
                                    // Si falla, seleccionar primera carta disponible
                                    const hand = playerState.hand || [];
                                    const playable = hand.filter(c => c && c.category !== 'trap');
                                    if (playable.length > 0) {
                                        gameEngine.handleAction(bot.id, 'select-card', {
                                            cardId: playable[0].instanceId
                                        });
                                    }
                                }
                            }
                        }
                    }

                    // Si todos seleccionaron, la fase cambiará automáticamente a 'reveal'
                    if (allSelected && gameEngine.phase === 'selection') {
                        // Forzar cambio si todos seleccionaron pero no cambió
                        await this.sleep(10);
                    }

                    await this.sleep(5);
                    continue;
                }

                // Fase de Revelación se resuelve automáticamente en resolveBattle
                if (currentPhase === 'reveal') {
                    await this.sleep(50); // Dar tiempo para que se resuelva
                    continue;
                }

                // Timeout de seguridad
                if (Date.now() - startTime > 120000) { // 120 segundos máximo
                    console.warn(`Partida excedió tiempo límite en ronda ${round}`);
                    break;
                }
            }

            if (iterations >= maxIterations) {
                console.warn('Partida alcanzó máximo de iteraciones');
            }

            const duration = (Date.now() - startTime) / 1000;

            // Si no hay ganador, determinar por puntos
            let finalWinner = gameEngine.winner;
            if (!finalWinner) {
                let maxPoints = -1;
                for (const player of gameEngine.players) {
                    if (player.points > maxPoints) {
                        maxPoints = player.points;
                        finalWinner = player;
                    }
                }
            }

            const result = {
                success: true,
                winner: finalWinner ? {
                    id: finalWinner.id,
                    name: finalWinner.name,
                    points: finalWinner.points
                } : null,
                players: gameEngine.players.map(p => ({
                    id: p.id,
                    name: p.name,
                    points: p.points,
                    handSize: p.hand.length
                })),
                rounds: gameEngine.round - 1,
                duration: Math.round(duration),
                nuclearUsed: gameEngine.nuclearUsed || false
            };

            return result;

        } catch (error) {
            console.error('Error en simulación:', error);
            return {
                success: false,
                error: error.message,
                players: gameEngine.players.map(p => ({
                    id: p.id,
                    name: p.name,
                    points: p.points || 0
                }))
            };
        }
    }

    /**
     * Simula múltiples partidas
     * @param {number} numGames - Número de partidas a simular
     * @param {number} numPlayers - Número de jugadores por partida
     * @param {Object} options - Opciones adicionales
     */
    async simulateMultipleGames(numGames, numPlayers = 2, options = {}) {
        const {
            strategies = null,
            onProgress = null,
            onComplete = null
        } = options;

        console.log(`\n🎮 Iniciando simulación de ${numGames} partidas con ${numPlayers} jugadores...\n`);

        const results = {
            total: numGames,
            completed: 0,
            failed: 0,
            games: [],
            winners: {},
            averageDuration: 0,
            nuclearUsage: 0
        };

        for (let i = 0; i < numGames; i++) {
            const gameResult = await this.simulateGame(numPlayers, strategies);

            if (gameResult.success) {
                results.completed++;
                results.games.push(gameResult);

                if (gameResult.winner) {
                    const winnerName = gameResult.winner.name;
                    results.winners[winnerName] = (results.winners[winnerName] || 0) + 1;
                }

                if (gameResult.nuclearUsed) {
                    results.nuclearUsage++;
                }
            } else {
                results.failed++;
            }

            // Callback de progreso
            if (onProgress) {
                onProgress(i + 1, numGames, gameResult);
            }

            // Mostrar progreso cada 10 partidas
            if ((i + 1) % 10 === 0 || i + 1 === numGames) {
                const progress = ((i + 1) / numGames * 100).toFixed(1);
                console.log(`Progreso: ${i + 1}/${numGames} (${progress}%)`);
            }
        }

        // Calcular estadísticas
        const durations = results.games.map(g => g.duration).filter(d => d > 0);
        results.averageDuration = durations.length > 0
            ? durations.reduce((a, b) => a + b, 0) / durations.length
            : 0;

        console.log(`\n✅ Simulación completada:`);
        console.log(`   - Partidas completadas: ${results.completed}/${results.total}`);
        console.log(`   - Partidas fallidas: ${results.failed}`);
        console.log(`   - Duración promedio: ${results.averageDuration.toFixed(2)}s`);
        console.log(`   - Uso de Nuclear: ${results.nuclearUsage} (${(results.nuclearUsage / results.completed * 100).toFixed(1)}%)`);
        console.log(`\n🏆 Ganadores:`);
        Object.entries(results.winners)
            .sort((a, b) => b[1] - a[1])
            .forEach(([name, wins]) => {
                console.log(`   - ${name}: ${wins} victorias (${(wins / results.completed * 100).toFixed(1)}%)`);
            });

        if (onComplete) {
            onComplete(results);
        }

        return results;
    }

    generateStrategies(numPlayers) {
        const allStrategies = ['random', 'aggressive', 'defensive', 'balanced'];
        const strategies = [];

        for (let i = 0; i < numPlayers; i++) {
            strategies.push(allStrategies[i % allStrategies.length]);
        }

        return strategies;
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

