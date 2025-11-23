# 🤖 Sistema de Simulaciones Automáticas

Sistema de bots y simulaciones para validar el juego automáticamente.

## 🚀 Uso Rápido

### Desde la línea de comandos:

```bash
# Simular 10 partidas con 2 jugadores (por defecto)
cd server
npm run simulate

# Simular 50 partidas con 3 jugadores
node bots/simulate.js 50 3

# Simular 100 partidas con 4 jugadores
node bots/simulate.js 100 4
```

### Desde la API (HTTP):

```bash
# Simular 20 partidas con 2 jugadores
curl -X POST http://localhost:3001/api/simulate \
  -H "Content-Type: application/json" \
  -d '{"numGames": 20, "numPlayers": 2}'

# Con estrategias específicas
curl -X POST http://localhost:3001/api/simulate \
  -H "Content-Type: application/json" \
  -d '{
    "numGames": 30,
    "numPlayers": 3,
    "strategies": ["aggressive", "defensive", "balanced"]
  }'
```

## 🎮 Estrategias de Bots

Los bots pueden usar diferentes estrategias:

- **`random`**: Decisiones completamente aleatorias
- **`aggressive`**: Prefiere cartas especiales, trampas agresivas (Sabotaje, Intercambio)
- **`defensive`**: Prefiere cartas básicas, trampas defensivas (Bloqueo, Espía)
- **`balanced`**: Mezcla de estrategias

## 📊 Qué se Registra

Cada partida simulada se registra automáticamente en la telemetría:
- Ganador y puntuación
- Duración de la partida
- Uso de Nuclear
- Cartas jugadas y sus resultados

## 🔍 Ejemplos de Testing

### Test 1: Validar equilibrio básico
```bash
# 100 partidas con 2 jugadores aleatorios
node bots/simulate.js 100 2
```

### Test 2: Validar con diferentes estrategias
```bash
# 50 partidas con estrategias específicas
node bots/simulate.js 50 3
# Luego revisar estadísticas en el dashboard
```

### Test 3: Validar con máximo de jugadores
```bash
# 30 partidas con 5 jugadores
node bots/simulate.js 30 5
```

### Test 4: Validar uso de Nuclear
```bash
# 200 partidas para ver frecuencia de Nuclear
node bots/simulate.js 200 2
# Revisar tasa de uso en estadísticas
```

## 📈 Revisar Resultados

Después de las simulaciones, puedes:

1. **Ver estadísticas en el dashboard:**
   - Abre el juego
   - Haz clic en "📊 Estadísticas"
   - Revisa las métricas

2. **Ver en consola:**
   - El simulador muestra un resumen al final
   - Incluye ganadores, duración promedio, uso de Nuclear

## ⚙️ Configuración Avanzada

### Estrategias personalizadas:

```javascript
// En GameSimulator.js puedes modificar generateStrategies()
// para crear diferentes combinaciones de estrategias
```

### Ajustar comportamiento de bots:

```javascript
// En BotPlayer.js puedes modificar:
// - shouldPlayTrap() - cuándo jugar trampas
// - chooseBattleCard() - qué carta elegir
// - chooseTrapTarget() - a quién apuntar
```

## 🐛 Troubleshooting

### El simulador se queda colgado:
- Verifica que el GameEngine esté funcionando correctamente
- Revisa los logs del servidor
- Reduce el número de partidas

### Partidas muy rápidas o muy lentas:
- Ajusta los `sleep()` en GameSimulator.js
- Verifica que no haya bucles infinitos

### Bots no toman decisiones:
- Verifica que tengan cartas en la mano
- Revisa los logs para errores de acciones

## 📝 Notas

- Las simulaciones se ejecutan en el mismo proceso que el servidor
- Los datos se guardan automáticamente en `server/data/telemetry.json`
- Puedes ejecutar múltiples simulaciones seguidas
- Las estadísticas se acumulan entre simulaciones

