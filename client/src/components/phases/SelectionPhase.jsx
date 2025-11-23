import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';

export default function SelectionPhase() {
    const { gameState, playerId, selectCard, changeCard, refreshGameState } = useGameStore();
    const [selectedCardId, setSelectedCardId] = useState(null);
    const [error, setError] = useState(null);

    if (!gameState || !playerId) {
        return (
            <div style={styles.error}>
                <p>No hay estado del juego. Intentando recargar...</p>
                <button onClick={refreshGameState}>Recargar Estado</button>
            </div>
        );
    }

    // Verificar que estamos en la fase correcta
    if (gameState.phase !== 'selection') {
        return (
            <div style={styles.error}>
                <p>No estás en la fase de selección. Fase actual: {gameState.phase}</p>
            </div>
        );
    }

    const myHand = gameState.hand || [];
    const playableCards = myHand.filter(card => card && card.category !== 'trap');
    const alreadySelected = gameState.selectedCard;

    const handleSelectCard = (cardId) => {
        setError(null);

        if (!cardId) {
            setError('No se seleccionó ninguna carta');
            return;
        }

        const card = myHand.find(c => c && c.instanceId === cardId);

        if (!card) {
            setError('Carta no encontrada en tu mano. Intenta recargar el estado.');
            refreshGameState();
            return;
        }

        // Verificar si es Papel Flexible y permitir cambio
        if (card.id === 'BASIC_PAPER_FLEXIBLE' && selectedCardId === cardId) {
            // Ya está seleccionada, mostrar opción de cambiar
            return;
        }

        setSelectedCardId(cardId);
        selectCard(cardId);
    };

    const handleChangeCard = (newCardId) => {
        if (alreadySelected && gameState.hand.find(c => c.instanceId === alreadySelected)?.id === 'BASIC_PAPER_FLEXIBLE') {
            changeCard(alreadySelected, newCardId);
            setSelectedCardId(newCardId);
        }
    };

    return (
        <div style={styles.container}>
            <h2>🎴 Fase de Selección</h2>
            <div style={styles.helpBox}>
                <p style={styles.helpText}>
                    <strong>¿Qué hacer?</strong> Todos los jugadores eligen simultáneamente una carta para la batalla.
                </p>
                <p style={styles.helpText}>
                    La carta se juega <strong>boca abajo</strong> - los demás no la verán hasta la revelación.
                </p>
                <p style={styles.helpText}>
                    <strong>No puedes jugar trampas aquí</strong> - solo cartas de batalla (Básicas, Especiales o Nuclear).
                </p>
            </div>
            {error && (
                <div style={styles.errorBox}>
                    <p style={styles.errorText}>⚠️ {error}</p>
                    <button onClick={refreshGameState} style={styles.refreshButton}>
                        Recargar Estado
                    </button>
                </div>
            )}

            {playableCards.length === 0 && !alreadySelected && (
                <div style={styles.errorBox}>
                    <p style={styles.errorText}>
                        ⚠️ No tienes cartas jugables en tu mano.
                    </p>
                    <p style={styles.errorText}>
                        Cartas en mano: {myHand.length} | Jugables: {playableCards.length}
                    </p>
                    <button onClick={refreshGameState} style={styles.refreshButton}>
                        Recargar Estado
                    </button>
                </div>
            )}

            <p style={styles.instruction}>
                {alreadySelected
                    ? '✅ Carta seleccionada. Esperando a otros jugadores...'
                    : playableCards.length > 0
                        ? '👉 Elige una carta para jugar en la batalla:'
                        : 'Esperando...'}
            </p>

            {alreadySelected && gameState.hand && gameState.hand.find(c => c && c.instanceId === alreadySelected)?.id === 'BASIC_PAPER_FLEXIBLE' && (
                <div style={styles.flexibleCard}>
                    <p>¡Puedes cambiar esta carta antes de revelar!</p>
                    <div style={styles.changeOptions}>
                        {playableCards.filter(c => c.instanceId !== alreadySelected).map((card) => (
                            <button
                                key={card.instanceId}
                                onClick={() => handleChangeCard(card.instanceId)}
                                style={styles.cardButton}
                            >
                                {card.name}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {!alreadySelected && playableCards.length > 0 && (
                <div style={styles.cards}>
                    {playableCards.map((card) => {
                        if (!card || !card.instanceId) {
                            console.warn('Carta inválida encontrada:', card);
                            return null;
                        }
                        return (
                            <button
                                key={card.instanceId}
                                onClick={() => handleSelectCard(card.instanceId)}
                                style={{
                                    ...styles.cardButton,
                                    ...(selectedCardId === card.instanceId ? styles.selectedCard : {})
                                }}
                            >
                                <div style={styles.cardName}>{card.name || 'Carta sin nombre'}</div>
                                <div style={styles.cardSymbol}>{getSymbolEmoji(card.symbol || card.baseSymbol)}</div>
                                <div style={styles.cardEffect}>{card.effect_description || 'Sin descripción'}</div>
                            </button>
                        );
                    })}
                </div>
            )}

            {!alreadySelected && playableCards.length === 0 && myHand.length > 0 && (
                <div style={styles.debugInfo}>
                    <p>Debug: Tienes {myHand.length} cartas en total</p>
                    <p>Cartas filtradas: {playableCards.length}</p>
                    <details>
                        <summary>Ver cartas en mano (debug)</summary>
                        <pre>{JSON.stringify(myHand, null, 2)}</pre>
                    </details>
                </div>
            )}
        </div>
    );
}

function getSymbolEmoji(symbol) {
    const emojis = {
        rock: '🪨',
        paper: '📄',
        scissors: '✂️',
        fire: '🔥',
        divine: '✨',
        giant: '👹',
        nuclear: '☢️'
    };
    return emojis[symbol] || '❓';
}

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    instruction: {
        fontSize: '18px',
        color: '#666',
        textAlign: 'center'
    },
    cards: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '15px',
        marginTop: '20px'
    },
    cardButton: {
        padding: '20px',
        background: 'white',
        border: '3px solid #e5e7eb',
        borderRadius: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        transition: 'all 0.2s',
        cursor: 'pointer'
    },
    selectedCard: {
        border: '3px solid #4f46e5',
        background: '#eef2ff',
        transform: 'scale(1.05)'
    },
    cardName: {
        fontSize: '18px',
        fontWeight: 'bold',
        color: '#333'
    },
    cardSymbol: {
        fontSize: '48px',
        textAlign: 'center'
    },
    cardEffect: {
        fontSize: '12px',
        color: '#666',
        textAlign: 'center'
    },
    flexibleCard: {
        background: '#fef3c7',
        padding: '20px',
        borderRadius: '8px',
        marginTop: '20px'
    },
    changeOptions: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '10px',
        marginTop: '15px'
    },
    helpBox: {
        background: '#fef3c7',
        border: '2px solid #f59e0b',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px'
    },
    helpText: {
        fontSize: '16px',
        color: '#92400e',
        marginBottom: '10px',
        lineHeight: '1.6'
    },
    errorBox: {
        background: '#fee2e2',
        border: '2px solid #ef4444',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px',
        textAlign: 'center'
    },
    errorText: {
        fontSize: '16px',
        color: '#991b1b',
        marginBottom: '10px'
    },
    error: {
        textAlign: 'center',
        padding: '40px',
        color: '#ef4444'
    },
    refreshButton: {
        background: '#ef4444',
        color: 'white',
        marginTop: '10px'
    },
    debugInfo: {
        background: '#f3f4f6',
        padding: '15px',
        borderRadius: '8px',
        marginTop: '20px',
        fontSize: '14px',
        color: '#666'
    }
};

