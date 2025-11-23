import { useGameStore } from '../../store/gameStore';

export default function RevealPhase() {
    const { gameState } = useGameStore();

    if (!gameState) return null;

    return (
        <div style={styles.container}>
            <h2>✨ Fase de Revelación</h2>
            <div style={styles.helpBox}>
                <p style={styles.helpText}>
                    <strong>¿Qué está pasando?</strong> Se están revelando todas las cartas y resolviendo la batalla.
                </p>
                <p style={styles.helpText}>
                    El orden de resolución es: <strong>Nuclear → Especiales → Básicas (RPS)</strong>
                </p>
                <p style={styles.helpText}>
                    Los ganadores recibirán puntos y se aplicarán los efectos de las cartas.
                </p>
            </div>
            <div style={styles.loading}>
                <div style={styles.spinner}></div>
                <p style={styles.loadingText}>Calculando resultados de la batalla...</p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '300px'
    },
    instruction: {
        fontSize: '18px',
        color: '#666',
        textAlign: 'center'
    },
    loading: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px',
        marginTop: '20px'
    },
    spinner: {
        width: '50px',
        height: '50px',
        border: '5px solid #e5e7eb',
        borderTop: '5px solid #4f46e5',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite'
    },
    loadingText: {
        fontSize: '18px',
        color: '#666',
        fontWeight: '600'
    },
    helpBox: {
        background: '#f0fdf4',
        border: '2px solid #10b981',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px'
    },
    helpText: {
        fontSize: '16px',
        color: '#065f46',
        marginBottom: '10px',
        lineHeight: '1.6'
    }
};

