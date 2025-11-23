import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { TelemetryManager } from '../telemetry/TelemetryManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Cargar cartas
const cardsData = JSON.parse(
    readFileSync(join(__dirname, '../../shared/cards.json'), 'utf-8')
);

export class GameEngine {
    constructor(players) {
        this.players = players.map(p => ({
            id: p.id,
            name: p.name,
            hand: [],
            points: 0,
            hasPlayedTrap: false
        }));

        this.deck = this.createDeck();
        this.discard = [];
        this.round = 1;
        this.maxRounds = 5;
        this.phase = 'action'; // action, selection, reveal
        this.currentActionPlayerIndex = 0;
        this.selectedCards = new Map(); // playerId -> cardId
        this.trapQueue = []; // Trampas pendientes de resolver
        this.logs = [];
        this.winner = null;
        this.startTime = Date.now(); // Para calcular duración
        this.cardUsage = {}; // Tracking de uso de cartas: cardId -> {played, won, points, name}
        this.nuclearUsed = false; // Si se usó Nuclear en esta partida

        // Repartir cartas iniciales (5 por jugador)
        this.dealInitialCards();

        this.addLog(`¡La partida ha comenzado! ${this.players.length} jugadores.`);
    }

    createDeck() {
        const deck = [];

        for (const cardTemplate of cardsData.cards) {
            for (let i = 0; i < cardTemplate.count; i++) {
                deck.push({
                    ...cardTemplate,
                    instanceId: `${cardTemplate.id}_${i}`,
                    // Para cartas especiales, asignar símbolo base aleatorio
                    baseSymbol: this.getBaseSymbolForSpecial(cardTemplate)
                });
            }
        }

        // Mezclar el mazo
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }

        return deck;
    }

    getBaseSymbolForSpecial(cardTemplate) {
        // Para cartas especiales, asignar un símbolo base aleatorio
        if (cardTemplate.category === 'special') {
            const symbols = ['rock', 'paper', 'scissors'];
            return symbols[Math.floor(Math.random() * symbols.length)];
        }
        return cardTemplate.symbol;
    }

    dealInitialCards() {
        for (let i = 0; i < 5; i++) {
            for (const player of this.players) {
                if (this.deck.length > 0) {
                    player.hand.push(this.deck.pop());
                }
            }
        }
    }

    handleAction(playerId, action, data) {
        const player = this.players.find(p => p.id === playerId);
        if (!player) {
            return { success: false, message: 'Jugador no encontrado' };
        }

        switch (action) {
            case 'draw-card':
                return this.handleDrawCard(player);

            case 'play-trap':
                return this.handlePlayTrap(player, data);

            case 'select-card':
                return this.handleSelectCard(player, data);

            case 'change-card':
                return this.handleChangeCard(player, data);

            case 'resolve-trap':
                return this.handleResolveTrap(player, data);

            default:
                return { success: false, message: 'Acción no válida' };
        }
    }

    handleDrawCard(player) {
        if (this.phase !== 'action') {
            return { success: false, message: 'No estás en la fase de acción' };
        }

        const currentPlayer = this.players[this.currentActionPlayerIndex];
        if (currentPlayer.id !== player.id) {
            return { success: false, message: 'No es tu turno' };
        }

        if (this.deck.length === 0) {
            return { success: false, message: 'El mazo está vacío' };
        }

        const card = this.deck.pop();
        player.hand.push(card);
        this.addLog(`${player.name} robó una carta.`);

        this.nextActionPlayer();
        return { success: true };
    }

    handlePlayTrap(player, data) {
        if (this.phase !== 'action') {
            return { success: false, message: 'No estás en la fase de acción' };
        }

        const currentPlayer = this.players[this.currentActionPlayerIndex];
        if (currentPlayer.id !== player.id) {
            return { success: false, message: 'No es tu turno' };
        }

        if (player.hasPlayedTrap) {
            return { success: false, message: 'Ya jugaste una trampa esta ronda' };
        }

        const { cardId, targetPlayerId } = data;
        const card = player.hand.find(c => c.instanceId === cardId);

        if (!card || card.category !== 'trap') {
            return { success: false, message: 'Carta de trampa no válida' };
        }

        // Remover carta de la mano
        const cardIndex = player.hand.findIndex(c => c.instanceId === cardId);
        player.hand.splice(cardIndex, 1);
        player.hasPlayedTrap = true;

        // Agregar a la cola de trampas
        this.trapQueue.push({
            playerId: player.id,
            card,
            targetPlayerId,
            resolved: false
        });

        this.addLog(`${player.name} jugó ${card.name}${targetPlayerId ? ` sobre ${this.players.find(p => p.id === targetPlayerId)?.name}` : ''}.`);

        this.nextActionPlayer();
        return { success: true };
    }

    handleSelectCard(player, data) {
        if (this.phase !== 'selection') {
            return { success: false, message: `No estás en la fase de selección. Fase actual: ${this.phase}` };
        }

        const { cardId } = data;

        if (!cardId) {
            return { success: false, message: 'No se proporcionó ID de carta' };
        }

        const card = player.hand.find(c => c && c.instanceId === cardId);

        if (!card) {
            console.error(`Carta no encontrada. Player: ${player.name}, CardId: ${cardId}, Hand size: ${player.hand.length}`);
            return { success: false, message: `Carta no encontrada en tu mano. Tienes ${player.hand.length} cartas.` };
        }

        if (card.category === 'trap') {
            return { success: false, message: 'No puedes jugar trampas en la fase de selección' };
        }

        // Verificar si ya seleccionó una carta
        if (this.selectedCards.has(player.id)) {
            const previousCardId = this.selectedCards.get(player.id);
            if (previousCardId === cardId) {
                return { success: true, message: 'Ya tienes esta carta seleccionada' };
            }
            // Permitir cambiar la selección
            this.addLog(`${player.name} cambió su selección.`);
        }

        this.selectedCards.set(player.id, cardId);
        this.addLog(`${player.name} seleccionó una carta.`);

        // Si todos han seleccionado, pasar a revelación
        if (this.selectedCards.size === this.players.length) {
            this.phase = 'reveal';
            this.resolveBattle();
        }

        return { success: true };
    }

    handleChangeCard(player, data) {
        // Para cartas con efecto de cambio (Papel Flexible)
        const { oldCardId, newCardId } = data;

        if (this.selectedCards.get(player.id) !== oldCardId) {
            return { success: false, message: 'Carta no seleccionada' };
        }

        const newCard = player.hand.find(c => c.instanceId === newCardId);
        if (!newCard) {
            return { success: false, message: 'Nueva carta no encontrada' };
        }

        this.selectedCards.set(player.id, newCardId);
        return { success: true };
    }

    handleResolveTrap(player, data) {
        // Resolver trampas pendientes
        const { trapIndex, choice } = data;
        const trap = this.trapQueue[trapIndex];

        if (!trap || trap.resolved) {
            return { success: false, message: 'Trampa no válida' };
        }

        // Implementar lógica de resolución según el tipo de trampa
        this.resolveTrapEffect(trap, choice);
        trap.resolved = true;

        return { success: true };
    }

    resolveTrapEffect(trap, choice) {
        const trapPlayer = this.players.find(p => p.id === trap.playerId);
        const targetPlayer = trap.targetPlayerId ? this.players.find(p => p.id === trap.targetPlayerId) : null;

        switch (trap.card.id) {
            case 'TRAP_INTERCAMBIO':
                if (targetPlayer) {
                    // Intercambiar una carta aleatoria
                    const playerCardIndex = Math.floor(Math.random() * trapPlayer.hand.length);
                    const targetCardIndex = Math.floor(Math.random() * targetPlayer.hand.length);

                    const playerCard = trapPlayer.hand[playerCardIndex];
                    const targetCard = targetPlayer.hand[targetCardIndex];

                    trapPlayer.hand[playerCardIndex] = targetCard;
                    targetPlayer.hand[targetCardIndex] = playerCard;

                    this.addLog(`${trapPlayer.name} intercambió una carta con ${targetPlayer.name}.`);
                }
                break;

            case 'TRAP_ESPIA':
                if (targetPlayer) {
                    this.addLog(`${trapPlayer.name} espió la mano de ${targetPlayer.name}.`);
                    // La información se enviará al cliente en el estado
                }
                break;

            case 'TRAP_SABOTAJE':
                if (targetPlayer && this.selectedCards.has(targetPlayer.id)) {
                    // Forzar a cambiar la carta seleccionada
                    this.selectedCards.delete(targetPlayer.id);
                    this.addLog(`${targetPlayer.name} fue saboteado y debe elegir otra carta.`);
                }
                break;

            case 'TRAP_BLOQUEO':
                // Anular otra trampa
                if (choice && choice.blockedTrapIndex !== undefined) {
                    const blockedTrap = this.trapQueue[choice.blockedTrapIndex];
                    if (blockedTrap) {
                        blockedTrap.resolved = true;
                        this.addLog(`${trapPlayer.name} bloqueó una trampa.`);
                    }
                }
                break;
        }
    }

    nextActionPlayer() {
        this.currentActionPlayerIndex++;
        if (this.currentActionPlayerIndex >= this.players.length) {
            // Todos han jugado su acción, pasar a selección
            this.phase = 'selection';
            this.currentActionPlayerIndex = 0;
            this.selectedCards.clear();
        }
    }

    resolveBattle() {
        // Resolver todas las trampas pendientes primero
        while (this.trapQueue.some(t => !t.resolved)) {
            // En una implementación completa, esperaríamos a que los jugadores resuelvan
            // Por ahora, auto-resolvemos las que no requieren elección
            for (const trap of this.trapQueue) {
                if (!trap.resolved && trap.card.id !== 'TRAP_BLOQUEO') {
                    this.resolveTrapEffect(trap, {});
                }
            }
        }

        // Obtener las cartas seleccionadas
        const playedCards = new Map();
        for (const player of this.players) {
            const cardId = this.selectedCards.get(player.id);
            if (cardId) {
                const card = player.hand.find(c => c.instanceId === cardId);
                if (card) {
                    playedCards.set(player.id, card);

                    // Tracking de cartas jugadas
                    const cardKey = card.id;
                    if (!this.cardUsage[cardKey]) {
                        this.cardUsage[cardKey] = {
                            name: card.name,
                            played: 0,
                            won: 0,
                            points: 0
                        };
                    }
                    this.cardUsage[cardKey].played++;

                    // Tracking de Nuclear
                    if (card.id === 'ULTRA_NUCLEAR') {
                        this.nuclearUsed = true;
                    }
                }
            }
        }

        // Orden de resolución: Nuclear > Especial > Básicas
        const winners = this.determineWinners(playedCards);

        // Calcular puntuación
        this.calculatePoints(winners, playedCards);

        // Aplicar efectos de cartas
        this.applyCardEffects(winners, playedCards);

        // Limpiar para siguiente ronda
        this.cleanupRound(playedCards);

        // Verificar si el juego terminó
        if (this.round > this.maxRounds) {
            this.endGame();
        } else {
            this.round++;
            this.phase = 'action';
            this.currentActionPlayerIndex = 0;
            this.selectedCards.clear();
            this.trapQueue = [];
            // Resetear hasPlayedTrap
            for (const player of this.players) {
                player.hasPlayedTrap = false;
            }
        }
    }

    determineWinners(playedCards) {
        const winners = [];

        // Verificar Nuclear primero
        const nuclearPlayers = [];
        for (const [playerId, card] of playedCards.entries()) {
            if (card.id === 'ULTRA_NUCLEAR') {
                nuclearPlayers.push(playerId);
            }
        }

        if (nuclearPlayers.length > 0) {
            return nuclearPlayers; // Nuclear gana a todo
        }

        // Resolver batallas normales
        const playerIds = Array.from(playedCards.keys());
        const results = new Map(); // playerId -> {wins: number, loses: number}

        for (const playerId of playerIds) {
            results.set(playerId, { wins: 0, loses: 0 });
        }

        // Comparar todas las cartas entre sí
        for (let i = 0; i < playerIds.length; i++) {
            for (let j = i + 1; j < playerIds.length; j++) {
                const player1Id = playerIds[i];
                const player2Id = playerIds[j];
                const card1 = playedCards.get(player1Id);
                const card2 = playedCards.get(player2Id);

                const winner = this.compareCards(card1, card2);
                if (winner === 1) {
                    results.get(player1Id).wins++;
                    results.get(player2Id).loses++;
                } else if (winner === 2) {
                    results.get(player2Id).wins++;
                    results.get(player1Id).loses++;
                }
            }
        }

        // Encontrar jugadores con más victorias
        let maxWins = 0;
        for (const [playerId, result] of results.entries()) {
            if (result.wins > maxWins) {
                maxWins = result.wins;
            }
        }

        if (maxWins > 0) {
            for (const [playerId, result] of results.entries()) {
                if (result.wins === maxWins && result.loses === 0) {
                    winners.push(playerId);
                }
            }
        }

        return winners;
    }

    compareCards(card1, card2) {
        // Nuclear gana a todo (ya se maneja antes)
        if (card1.id === 'ULTRA_NUCLEAR') return 1;
        if (card2.id === 'ULTRA_NUCLEAR') return 2;

        // Obtener símbolos base
        const symbol1 = card1.baseSymbol || card1.symbol;
        const symbol2 = card2.baseSymbol || card2.symbol;

        // Reglas básicas RPS
        if (symbol1 === 'rock' && symbol2 === 'scissors') return 1;
        if (symbol1 === 'scissors' && symbol2 === 'rock') return 2;
        if (symbol1 === 'scissors' && symbol2 === 'paper') return 1;
        if (symbol1 === 'paper' && symbol2 === 'scissors') return 2;
        if (symbol1 === 'paper' && symbol2 === 'rock') return 1;
        if (symbol1 === 'rock' && symbol2 === 'paper') return 2;

        // Empate
        if (symbol1 === symbol2) {
            // Verificar efectos de empate (Piedra Peso Extra)
            if (card1.id === 'BASIC_ROCK_PESO_EXTRA') return 1;
            if (card2.id === 'BASIC_ROCK_PESO_EXTRA') return 2;
            return 0;
        }

        return 0;
    }

    calculatePoints(winners, playedCards) {
        if (winners.length === 0) {
            this.addLog('Empate en esta ronda. Nadie gana puntos.');
            return;
        }

        const defeatedCount = this.players.length - winners.length;

        for (const winnerId of winners) {
            const player = this.players.find(p => p.id === winnerId);
            const card = playedCards.get(winnerId);

            // Puntos base: +1 por cada jugador derrotado
            let points = defeatedCount;

            // Efectos especiales
            if (card.id === 'BASIC_SCISSORS_CORTE_RAPIDO') {
                points += 1;
                this.addLog(`${player.name} obtiene +1 punto extra por Corte Rápido.`);
            }

            if (card.id === 'SPECIAL_GIGANTE' && defeatedCount >= 2) {
                points += 2;
                this.addLog(`${player.name} obtiene +2 puntos extra por Gigante.`);
            }

            if (card.id === 'ULTRA_NUCLEAR') {
                points = this.players.length; // +1 por cada jugador
                this.addLog(`${player.name} obtiene ${points} puntos por Nuclear.`);
            }

            player.points += points;
            this.addLog(`${player.name} gana ${points} puntos (Total: ${player.points}).`);

            // Tracking de cartas ganadoras
            const cardKey = card.id;
            if (this.cardUsage[cardKey]) {
                this.cardUsage[cardKey].won++;
                this.cardUsage[cardKey].points += points;
            }
        }
    }

    applyCardEffects(winners, playedCards) {
        for (const [playerId, card] of playedCards.entries()) {
            const player = this.players.find(p => p.id === playerId);
            const isWinner = winners.includes(playerId);

            // Efectos de cartas básicas
            if (card.id === 'BASIC_ROCK_LANZADA' && !isWinner) {
                if (this.deck.length > 0) {
                    player.hand.push(this.deck.pop());
                    this.addLog(`${player.name} roba una carta por efecto de Lanzada.`);
                }
            }

            if (card.id === 'BASIC_PAPER_ENVOLVER' && isWinner) {
                if (this.deck.length > 0) {
                    player.hand.push(this.deck.pop());
                    this.addLog(`${player.name} roba una carta por efecto de Envolver.`);
                }
            }

            if (card.id === 'SPECIAL_FIRE' && isWinner) {
                // El rival descarta una carta
                const defeatedPlayers = this.players.filter(p => !winners.includes(p.id));
                if (defeatedPlayers.length > 0) {
                    const target = defeatedPlayers[0];
                    if (target.hand.length > 0) {
                        const discarded = target.hand.pop();
                        this.discard.push(discarded);
                        this.addLog(`${target.name} descarta una carta por efecto de Fuego.`);
                    }
                }
            }

            // Nuclear: descartar toda la mano
            if (card.id === 'ULTRA_NUCLEAR' && isWinner) {
                while (player.hand.length > 0) {
                    this.discard.push(player.hand.pop());
                }
                this.addLog(`${player.name} descarta toda su mano por efecto de Nuclear.`);
            }

            // Mover carta jugada al descarte
            const cardIndex = player.hand.findIndex(c => c.instanceId === card.instanceId);
            if (cardIndex !== -1) {
                player.hand.splice(cardIndex, 1);
                this.discard.push(card);
            }
        }
    }

    cleanupRound(playedCards) {
        // Ya se maneja en applyCardEffects
    }

    endGame() {
        // Determinar ganador
        let maxPoints = 0;
        let winners = [];

        for (const player of this.players) {
            if (player.points > maxPoints) {
                maxPoints = player.points;
                winners = [player];
            } else if (player.points === maxPoints) {
                winners.push(player);
            }
        }

        // En caso de empate, ganar por cartas en mano
        if (winners.length > 1) {
            let maxCards = 0;
            const finalWinners = [];
            for (const player of winners) {
                if (player.hand.length > maxCards) {
                    maxCards = player.hand.length;
                    finalWinners.length = 0;
                    finalWinners.push(player);
                } else if (player.hand.length === maxCards) {
                    finalWinners.push(player);
                }
            }
            winners = finalWinners;
        }

        this.winner = winners[0];
        this.addLog(`¡${this.winner.name} gana la partida con ${this.winner.points} puntos!`);

        // Registrar telemetría
        const duration = (Date.now() - this.startTime) / 1000; // en segundos

        TelemetryManager.recordGame({
            playerCount: this.players.length,
            players: this.players.map(p => ({
                id: p.id,
                name: p.name,
                points: p.points,
                handSize: p.hand.length,
                isWinner: p.id === this.winner.id
            })),
            winner: {
                id: this.winner.id,
                name: this.winner.name,
                points: this.winner.points
            },
            rounds: this.round - 1, // -1 porque se incrementa antes de verificar
            duration: Math.round(duration),
            cardUsage: this.cardUsage,
            nuclearUsed: this.nuclearUsed ? 1 : 0
        });
    }

    addLog(message) {
        this.logs.push({
            timestamp: Date.now(),
            message
        });
        // Mantener solo los últimos 50 logs
        if (this.logs.length > 50) {
            this.logs.shift();
        }
    }

    getPublicState() {
        return {
            players: this.players.map(p => ({
                id: p.id,
                name: p.name,
                handSize: p.hand.length,
                points: p.points,
                hasPlayedTrap: p.hasPlayedTrap
            })),
            round: this.round,
            maxRounds: this.maxRounds,
            phase: this.phase,
            currentActionPlayerIndex: this.currentActionPlayerIndex,
            deckSize: this.deck.length,
            discardSize: this.discard.length,
            logs: this.logs.slice(-10), // Últimos 10 logs
            winner: this.winner ? {
                id: this.winner.id,
                name: this.winner.name,
                points: this.winner.points
            } : null,
            trapQueue: this.trapQueue.map(t => ({
                playerId: t.playerId,
                cardName: t.card.name,
                targetPlayerId: t.targetPlayerId,
                resolved: t.resolved
            }))
        };
    }

    getPlayerState(playerId) {
        const player = this.players.find(p => p.id === playerId);
        if (!player) return null;

        const publicState = this.getPublicState();

        return {
            ...publicState,
            hand: player.hand.map(card => ({
                ...card,
                // No exponer información sensible
            })),
            selectedCard: this.selectedCards.get(playerId) || null,
            // Información de espionaje
            spiedHands: this.getSpiedHands(playerId)
        };
    }

    getSpiedHands(playerId) {
        // Retornar manos espiadas por este jugador
        const spiedHands = {};
        for (const trap of this.trapQueue) {
            if (trap.playerId === playerId && trap.card.id === 'TRAP_ESPIA' && trap.targetPlayerId) {
                const targetPlayer = this.players.find(p => p.id === trap.targetPlayerId);
                if (targetPlayer) {
                    spiedHands[trap.targetPlayerId] = targetPlayer.hand;
                }
            }
        }
        return spiedHands;
    }
}

