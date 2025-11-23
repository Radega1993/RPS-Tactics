import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';

export default function ActionPhase() {
    const { gameState, playerId, drawCard, playTrap } = useGameStore();
    const [selectedTrap, setSelectedTrap] = useState(null);

    if (!gameState || !playerId) return null;

    const currentPlayer = gameState.players[gameState.currentActionPlayerIndex];
    const isMyTurn = currentPlayer?.id === playerId;
    const myPlayer = gameState.players.find(p => p.id === playerId);
    const myHand = gameState.hand || [];

    const trapCards = myHand.filter(card => card.category === 'trap');
    const canPlayTrap = !myPlayer?.hasPlayedTrap && trapCards.length > 0;

    // Trampas que requieren objetivo
    const trapsNeedingTarget = ['TRAP_INTERCAMBIO', 'TRAP_ESPIA', 'TRAP_SABOTAJE'];
    const needsTarget = selectedTrap && trapsNeedingTarget.includes(selectedTrap.id);

    // Jugadores disponibles como objetivo (excluyendo al jugador actual)
    const availableTargets = gameState.players.filter(p => p.id !== playerId);

    if (!isMyTurn) {
        return (
            <div style={styles.waiting}>
                <h2>⏳ Esperando a {currentPlayer?.name}...</h2>
                <p style={styles.waitingText}>
                    Es el turno de <strong>{currentPlayer?.name}</strong> en la Fase de Acción.
                </p>
                <p style={styles.waitingText}>
                    {currentPlayer?.name} debe elegir: robar una carta o jugar una trampa.
                </p>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <h2>⚡ Tu Turno - Fase de Acción</h2>
            <div style={styles.helpBox}>
                <p style={styles.helpText}>
                    <strong>¿Qué hacer?</strong> En esta fase, por turnos, cada jugador puede:
                </p>
                <ul style={styles.helpList}>
                    <li><strong>Robar 1 carta</strong> del mazo para tener más opciones</li>
                    <li><strong>Jugar una trampa</strong> (solo 1 por ronda) para afectar a otros jugadores</li>
                </ul>
                <p style={styles.helpText}>
                    Las trampas se resuelven antes de la batalla. Algunas requieren elegir un objetivo.
                </p>
            </div>

            <div style={styles.actions}>
                <button onClick={drawCard} style={styles.actionButton}>
                    Robar 1 Carta
                </button>

                {canPlayTrap && !needsTarget && (
                    <div style={styles.traps}>
                        <h3>Jugar Trampa:</h3>
                        <div style={styles.trapCards}>
                            {trapCards.map((card) => (
                                <button
                                    key={card.instanceId}
                                    onClick={() => {
                                        if (trapsNeedingTarget.includes(card.id)) {
                                            setSelectedTrap(card);
                                        } else {
                                            playTrap(card.instanceId);
                                        }
                                    }}
                                    style={styles.trapButton}
                                >
                                    <div style={styles.cardName}>{card.name}</div>
                                    <div style={styles.cardEffect}>{card.effect_description}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {needsTarget && (
                    <div style={styles.targetSelection}>
                        <h3>Selecciona un objetivo para {selectedTrap.name}:</h3>
                        <div style={styles.targetList}>
                            {availableTargets.map((target) => (
                                <button
                                    key={target.id}
                                    onClick={() => {
                                        playTrap(selectedTrap.instanceId, target.id);
                                        setSelectedTrap(null);
                                    }}
                                    style={styles.targetButton}
                                >
                                    {target.name}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => setSelectedTrap(null)}
                            style={styles.cancelButton}
                        >
                            Cancelar
                        </button>
                    </div>
                )}

                {!canPlayTrap && myPlayer?.hasPlayedTrap && (
                    <p style={styles.info}>Ya jugaste una trampa esta ronda</p>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    waiting: {
        textAlign: 'center',
        padding: '40px'
    },
    waitingText: {
        fontSize: '16px',
        color: '#666',
        marginTop: '10px'
    },
    helpBox: {
        background: '#eff6ff',
        border: '2px solid #3b82f6',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px'
    },
    helpText: {
        fontSize: '16px',
        color: '#1e40af',
        marginBottom: '10px',
        lineHeight: '1.6'
    },
    helpList: {
        marginLeft: '20px',
        color: '#1e40af',
        lineHeight: '1.8'
    },
    instruction: {
        fontSize: '18px',
        color: '#666'
    },
    actions: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    actionButton: {
        padding: '20px',
        fontSize: '20px',
        background: '#4f46e5'
    },
    traps: {
        marginTop: '20px'
    },
    trapCards: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '15px',
        marginTop: '15px'
    },
    trapButton: {
        padding: '15px',
        background: '#dc2626',
        textAlign: 'left',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
    },
    cardName: {
        fontSize: '18px',
        fontWeight: 'bold'
    },
    cardEffect: {
        fontSize: '14px',
        opacity: 0.9
    },
    info: {
        color: '#666',
        fontStyle: 'italic'
    },
    targetSelection: {
        marginTop: '20px',
        padding: '20px',
        background: '#fef3c7',
        borderRadius: '12px'
    },
    targetList: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '10px',
        marginTop: '15px',
        marginBottom: '15px'
    },
    targetButton: {
        padding: '15px 25px',
        background: '#dc2626',
        fontSize: '16px'
    },
    cancelButton: {
        padding: '10px 20px',
        background: '#6b7280',
        fontSize: '14px'
    }
};

