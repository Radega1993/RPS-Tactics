import { useGameStore } from '../../store/gameStore';

export default function GameOver() {
    const { gameState } = useGameStore();

    if (!gameState || !gameState.winner) return null;

    const sortedPlayers = [...gameState.players].sort((a, b) => b.points - a.points);

    return (
        <div style={styles.container}>
            <div style={styles.winnerCard}>
                <h1 style={styles.winnerTitle}>🏆 ¡{gameState.winner.name} Gana! 🏆</h1>
                <p style={styles.winnerPoints}>{gameState.winner.points} puntos</p>
            </div>

            <div style={styles.ranking}>
                <h2>Clasificación Final</h2>
                {sortedPlayers.map((player, index) => (
                    <div
                        key={player.id}
                        style={{
                            ...styles.rankItem,
                            ...(player.id === gameState.winner.id ? styles.winnerItem : {})
                        }}
                    >
                        <span style={styles.rank}>#{index + 1}</span>
                        <span style={styles.name}>{player.name}</span>
                        <span style={styles.points}>{player.points} puntos</span>
                        <span style={styles.cards}>{player.handSize} cartas</span>
                    </div>
                ))}
            </div>

            <button
                onClick={() => window.location.reload()}
                style={styles.newGameButton}
            >
                Nueva Partida
            </button>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
        gap: '30px'
    },
    winnerCard: {
        background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
        padding: '40px',
        borderRadius: '20px',
        textAlign: 'center',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
    },
    winnerTitle: {
        fontSize: '3rem',
        color: 'white',
        marginBottom: '10px'
    },
    winnerPoints: {
        fontSize: '2rem',
        color: 'white',
        fontWeight: 'bold'
    },
    ranking: {
        background: 'white',
        padding: '30px',
        borderRadius: '16px',
        minWidth: '400px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
    },
    rankItem: {
        display: 'grid',
        gridTemplateColumns: '50px 1fr 100px 80px',
        gap: '15px',
        padding: '15px',
        margin: '10px 0',
        background: '#f9fafb',
        borderRadius: '8px',
        alignItems: 'center'
    },
    winnerItem: {
        background: '#fef3c7',
        border: '2px solid #fbbf24'
    },
    rank: {
        fontSize: '20px',
        fontWeight: 'bold',
        color: '#666'
    },
    name: {
        fontSize: '18px',
        fontWeight: '600'
    },
    points: {
        fontSize: '16px',
        color: '#4f46e5',
        fontWeight: 'bold'
    },
    cards: {
        fontSize: '14px',
        color: '#666'
    },
    newGameButton: {
        padding: '15px 40px',
        fontSize: '20px',
        background: '#10b981'
    }
};

