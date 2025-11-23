#!/usr/bin/env node

/**
 * Script para ejecutar simulaciones de partidas
 * Uso: node server/bots/simulate.js [numGames] [numPlayers]
 */

import { GameSimulator } from './GameSimulator.js';

const args = process.argv.slice(2);
const numGames = parseInt(args[0]) || 10;
const numPlayers = parseInt(args[1]) || 2;

console.log('🤖 Simulador de Partidas RPS Tactics\n');

const simulator = new GameSimulator();

simulator.simulateMultipleGames(numGames, numPlayers, {
    onProgress: (current, total, result) => {
        if (result.success && result.winner) {
            // Silencioso durante la simulación
        }
    },
    onComplete: (results) => {
        console.log('\n📊 Resumen final:');
        console.log(JSON.stringify({
            total: results.total,
            completed: results.completed,
            failed: results.failed,
            averageDuration: results.averageDuration.toFixed(2),
            nuclearUsage: results.nuclearUsage,
            winners: results.winners
        }, null, 2));

        process.exit(0);
    }
}).catch(error => {
    console.error('Error en simulación:', error);
    process.exit(1);
});

