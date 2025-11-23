import { GameEngine } from '../game/GameEngine.js';

/**
 * Bot básico para testing automático
 * Estrategias simples para simular jugadores
 */
export class BotPlayer {
    constructor(name, strategy = 'random') {
        this.name = name;
        this.strategy = strategy; // 'random', 'aggressive', 'defensive', 'balanced'
        this.id = `bot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Decide qué acción tomar en la fase de acción
     */
    decideAction(gameState, playerState) {
        const hand = playerState.hand || [];
        const trapCards = hand.filter(c => c && c.category === 'trap');
        const hasPlayedTrap = playerState.hasPlayedTrap;

        // Si no ha jugado trampa y tiene trampas, decidir si jugar una
        if (!hasPlayedTrap && trapCards.length > 0) {
            const shouldPlayTrap = this.shouldPlayTrap(trapCards, gameState);
            if (shouldPlayTrap) {
                const trap = this.chooseTrap(trapCards, gameState, playerState);
                if (trap) {
                    return {
                        action: 'play-trap',
                        cardId: trap.instanceId,
                        targetPlayerId: this.chooseTrapTarget(trap, gameState, playerState)
                    };
                }
            }
        }

        // Por defecto, robar carta
        return { action: 'draw-card' };
    }

    /**
     * Decide qué carta seleccionar para la batalla
     */
    decideCardSelection(playerState, gameState) {
        const hand = playerState.hand || [];
        const playableCards = hand.filter(c => c && c.category !== 'trap');

        if (playableCards.length === 0) {
            return null;
        }

        return this.chooseBattleCard(playableCards, gameState, playerState);
    }

    shouldPlayTrap(trapCards, gameState) {
        switch (this.strategy) {
            case 'aggressive':
                // Juega trampas agresivas (Sabotaje, Intercambio)
                const aggressiveTraps = trapCards.filter(t =>
                    t.id === 'TRAP_SABOTAJE' || t.id === 'TRAP_INTERCAMBIO'
                );
                return aggressiveTraps.length > 0 && Math.random() > 0.3;

            case 'defensive':
                // Juega trampas defensivas (Bloqueo, Espía)
                const defensiveTraps = trapCards.filter(t =>
                    t.id === 'TRAP_BLOQUEO' || t.id === 'TRAP_ESPIA'
                );
                return defensiveTraps.length > 0 && Math.random() > 0.4;

            case 'balanced':
                return Math.random() > 0.5;

            case 'random':
            default:
                return Math.random() > 0.6;
        }
    }

    chooseTrap(trapCards, gameState, playerState) {
        switch (this.strategy) {
            case 'aggressive':
                // Prefiere Sabotaje o Intercambio
                const aggressive = trapCards.find(t => t.id === 'TRAP_SABOTAJE') ||
                    trapCards.find(t => t.id === 'TRAP_INTERCAMBIO');
                return aggressive || trapCards[Math.floor(Math.random() * trapCards.length)];

            case 'defensive':
                // Prefiere Bloqueo o Espía
                const defensive = trapCards.find(t => t.id === 'TRAP_BLOQUEO') ||
                    trapCards.find(t => t.id === 'TRAP_ESPIA');
                return defensive || trapCards[Math.floor(Math.random() * trapCards.length)];

            default:
                return trapCards[Math.floor(Math.random() * trapCards.length)];
        }
    }

    chooseTrapTarget(trap, gameState, playerState) {
        const otherPlayers = gameState.players.filter(p => p.id !== playerState.id);
        if (otherPlayers.length === 0) return null;

        switch (trap.id) {
            case 'TRAP_SABOTAJE':
            case 'TRAP_INTERCAMBIO':
            case 'TRAP_ESPIA':
                // Elegir el jugador con más puntos o más cartas
                if (this.strategy === 'aggressive') {
                    const highestPoints = Math.max(...otherPlayers.map(p => p.points || 0));
                    const target = otherPlayers.find(p => p.points === highestPoints);
                    return target ? target.id : otherPlayers[0].id;
                }
                return otherPlayers[Math.floor(Math.random() * otherPlayers.length)].id;

            default:
                return null;
        }
    }

    chooseBattleCard(playableCards, gameState, playerState) {
        // Filtrar Nuclear (solo usarlo en situaciones específicas)
        const nonNuclear = playableCards.filter(c => c.id !== 'ULTRA_NUCLEAR');
        const hasNuclear = playableCards.some(c => c.id === 'ULTRA_NUCLEAR');

        switch (this.strategy) {
            case 'aggressive':
                // Prefiere cartas especiales y Nuclear si está perdiendo
                if (hasNuclear && this.isLosing(playerState, gameState)) {
                    const nuclear = playableCards.find(c => c.id === 'ULTRA_NUCLEAR');
                    if (nuclear && Math.random() > 0.3) return nuclear.instanceId;
                }
                const specials = nonNuclear.filter(c => c.category === 'special');
                if (specials.length > 0) {
                    return specials[Math.floor(Math.random() * specials.length)].instanceId;
                }
                break;

            case 'defensive':
                // Prefiere cartas básicas con efectos defensivos
                const defensive = nonNuclear.filter(c =>
                    c.id === 'BASIC_ROCK_PESO_EXTRA' ||
                    c.id === 'BASIC_SCISSORS_DOBLE_FILO'
                );
                if (defensive.length > 0) {
                    return defensive[Math.floor(Math.random() * defensive.length)].instanceId;
                }
                break;

            case 'balanced':
                // Mezcla de especiales y básicas
                if (Math.random() > 0.5) {
                    const specials = nonNuclear.filter(c => c.category === 'special');
                    if (specials.length > 0) {
                        return specials[Math.floor(Math.random() * specials.length)].instanceId;
                    }
                }
                break;
        }

        // Por defecto, elegir aleatoriamente
        return playableCards[Math.floor(Math.random() * playableCards.length)].instanceId;
    }

    isLosing(playerState, gameState) {
        const myPoints = playerState.points || 0;
        const maxPoints = Math.max(...gameState.players.map(p => p.points || 0));
        return myPoints < maxPoints - 2; // Perdiendo por 2+ puntos
    }
}

