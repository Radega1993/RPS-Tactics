import { useState } from 'react';

export default function GameRules() {
    const [showRules, setShowRules] = useState(false);

    if (!showRules) {
        return (
            <button
                onClick={() => setShowRules(true)}
                style={styles.toggleButton}
            >
                📖 Ver Reglas
            </button>
        );
    }

    return (
        <div style={styles.overlay}>
            <div style={styles.modal}>
                <div style={styles.header}>
                    <h2>📖 Cómo Jugar RPS Tactics</h2>
                    <button onClick={() => setShowRules(false)} style={styles.closeButton}>
                        ✕
                    </button>
                </div>

                <div style={styles.content}>
                    <section style={styles.section}>
                        <h3>🎯 Objetivo</h3>
                        <p>Ganar más puntos que tus rivales después de <strong>5 rondas</strong>.</p>
                        <p>En caso de empate, gana quien tenga más cartas en mano.</p>
                    </section>

                    <section style={styles.section}>
                        <h3>🔄 Cómo Funciona una Ronda</h3>
                        <div style={styles.phase}>
                            <h4>1️⃣ Fase de Acción (por turnos)</h4>
                            <p>Cada jugador, en su turno, elige:</p>
                            <ul>
                                <li><strong>Robar 1 carta</strong> del mazo</li>
                                <li><strong>Jugar una trampa</strong> (solo 1 por ronda)</li>
                            </ul>
                        </div>

                        <div style={styles.phase}>
                            <h4>2️⃣ Fase de Selección (simultánea)</h4>
                            <p>Todos los jugadores eligen <strong>una carta boca abajo</strong> para la batalla.</p>
                            <p>Las trampas NO se pueden jugar aquí.</p>
                        </div>

                        <div style={styles.phase}>
                            <h4>3️⃣ Fase de Revelación</h4>
                            <p>Se revelan las cartas y se resuelve la batalla:</p>
                            <ol>
                                <li>☢️ <strong>Nuclear</strong> gana a todo</li>
                                <li>✨ <strong>Especiales</strong> (Fuego, Divina, Gigante)</li>
                                <li>🪨 <strong>Piedra</strong> gana a ✂️ Tijeras</li>
                                <li>✂️ <strong>Tijeras</strong> gana a 📄 Papel</li>
                                <li>📄 <strong>Papel</strong> gana a 🪨 Piedra</li>
                                <li>Empate = nadie gana</li>
                            </ol>
                        </div>
                    </section>

                    <section style={styles.section}>
                        <h3>🧮 Puntuación</h3>
                        <ul>
                            <li><strong>+1 punto</strong> por cada jugador que derrotes</li>
                            <li><strong>+1 extra</strong> con Tijeras "Corte Rápido" si ganas</li>
                            <li><strong>+2 extra</strong> con Gigante si derrotas 2+ jugadores</li>
                            <li><strong>+1 por jugador</strong> con Nuclear (pero descartas toda tu mano)</li>
                        </ul>
                    </section>

                    <section style={styles.section}>
                        <h3>🎴 Tipos de Cartas</h3>
                        <div style={styles.cardType}>
                            <h4>Básicas (36 cartas)</h4>
                            <p>Piedra, Papel o Tijeras con efectos leves (robar cartas, puntos extra, etc.)</p>
                        </div>
                        <div style={styles.cardType}>
                            <h4>Especiales (9 cartas)</h4>
                            <p><strong>Fuego:</strong> Gana y hace descartar carta al rival</p>
                            <p><strong>Divina:</strong> Inmune a trampas</p>
                            <p><strong>Gigante:</strong> +2 puntos si derrotas 2+ jugadores</p>
                        </div>
                        <div style={styles.cardType}>
                            <h4>Trampas (8 cartas)</h4>
                            <p><strong>Bloqueo:</strong> Anula una trampa que te apunta</p>
                            <p><strong>Intercambio:</strong> Intercambia una carta con un rival</p>
                            <p><strong>Espía:</strong> Mira la mano de un rival</p>
                            <p><strong>Sabotaje:</strong> Fuerza a un rival a cambiar su carta</p>
                        </div>
                        <div style={styles.cardType}>
                            <h4>Ultra (1 carta)</h4>
                            <p><strong>Nuclear:</strong> Gana a todo, +1 punto por jugador, pero descartas toda tu mano</p>
                        </div>
                    </section>

                    <section style={styles.section}>
                        <h3>💡 Consejos</h3>
                        <ul>
                            <li>Las trampas se juegan en la <strong>Fase de Acción</strong>, no en la batalla</li>
                            <li>Solo puedes jugar <strong>1 trampa por ronda</strong></li>
                            <li>Algunas trampas requieren elegir un objetivo</li>
                            <li>Guarda la Nuclear para el momento perfecto</li>
                            <li>Observa las cartas que juegan tus rivales para predecir</li>
                        </ul>
                    </section>
                </div>

                <div style={styles.footer}>
                    <button onClick={() => setShowRules(false)} style={styles.understandButton}>
                        Entendido, ¡a jugar!
                    </button>
                </div>
            </div>
        </div>
    );
}

const styles = {
    overlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px'
    },
    modal: {
        background: 'white',
        borderRadius: '16px',
        maxWidth: '800px',
        maxHeight: '90vh',
        overflowY: 'auto',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px',
        borderBottom: '2px solid #e5e7eb',
        position: 'sticky',
        top: 0,
        background: 'white',
        zIndex: 10
    },
    closeButton: {
        background: '#ef4444',
        color: 'white',
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        padding: 0,
        fontSize: '18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    content: {
        padding: '20px'
    },
    section: {
        marginBottom: '30px'
    },
    phase: {
        background: '#f9fafb',
        padding: '15px',
        borderRadius: '8px',
        marginBottom: '15px'
    },
    cardType: {
        background: '#f3f4f6',
        padding: '15px',
        borderRadius: '8px',
        marginBottom: '10px'
    },
    footer: {
        padding: '20px',
        borderTop: '2px solid #e5e7eb',
        textAlign: 'center'
    },
    understandButton: {
        padding: '15px 40px',
        fontSize: '18px',
        background: '#10b981'
    },
    toggleButton: {
        position: 'fixed',
        top: '20px',
        right: '80px',
        zIndex: 100,
        background: '#4f46e5',
        padding: '10px 20px'
    }
};

