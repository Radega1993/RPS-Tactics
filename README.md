# 🪨📄✂️ RPS TACTICS - MVP Online

MVP jugable online para validar el juego RPS Tactics antes de la versión física.

## 🚀 Inicio Rápido

### Prerrequisitos
- Node.js 18+ instalado
- npm o yarn

### Instalación

1. **Instalar dependencias del proyecto raíz:**
```bash
npm install
```

2. **Instalar dependencias del servidor:**
```bash
cd server
npm install
cd ..
```

3. **Instalar dependencias del cliente:**
```bash
cd client
npm install
cd ..
```

### Ejecutar el MVP

**Opción 1: Ejecutar todo junto (recomendado)**
```bash
npm run dev
```

Esto iniciará:
- Servidor en `http://localhost:3001`
- Cliente en `http://localhost:5173`

**Opción 2: Ejecutar por separado**

Terminal 1 (Servidor):
```bash
cd server
npm run dev
```

Terminal 2 (Cliente):
```bash
cd client
npm run dev
```

## 🎮 Cómo Jugar

1. **Crear o unirse a un lobby:**
   - Abre `http://localhost:5173` en tu navegador
   - Ingresa tu nombre
   - Crea un lobby o únete con un ID

2. **Iniciar partida:**
   - El host puede iniciar cuando haya 2-5 jugadores
   - Cada jugador recibe 5 cartas iniciales

3. **Fases del juego:**
   - **Fase de Acción:** Roba una carta o juega una trampa
   - **Fase de Selección:** Elige una carta para jugar
   - **Fase de Revelación:** Se resuelven las batallas automáticamente

4. **Objetivo:**
   - Gana quien tenga más puntos después de 5 rondas
   - En empate, gana quien tenga más cartas en mano

## 📁 Estructura del Proyecto

```
RPS-Tactics/
├── server/              # Backend Node.js + Socket.io
│   ├── game/
│   │   ├── GameEngine.js    # Lógica principal del juego
│   │   └── LobbyManager.js  # Gestión de lobbies
│   └── index.js             # Servidor Express + Socket.io
├── client/              # Frontend React + Vite
│   └── src/
│       ├── components/      # Componentes React
│       ├── store/           # Zustand store
│       └── App.jsx
├── shared/              # Archivos compartidos
│   └── cards.json          # Definición de cartas
└── package.json
```

## 🎯 Características Implementadas

✅ Sistema de lobbies online  
✅ Multijugador 2-5 jugadores  
✅ Fases de juego (Acción, Selección, Revelación)  
✅ Sistema de cartas completo  
✅ Efectos de cartas básicas  
✅ Cartas especiales (Fuego, Divina, Gigante)  
✅ Trampas (Bloqueo, Intercambio, Espía, Sabotaje)  
✅ Carta Nuclear  
✅ Sistema de puntuación  
✅ Logs de acciones  
✅ Detección de ganador  

## 🔧 Tecnologías

- **Backend:** Node.js, Express, Socket.io
- **Frontend:** React, Vite, Zustand
- **Comunicación:** WebSockets (tiempo real)

## 📝 Notas de Desarrollo

### Fases Modificadas (MVP Online Directo)

El desarrollo se enfocó directamente en la versión online, saltándose las fases locales:

1. ✅ **Sistema de cartas y mazo** - Implementado
2. ✅ **Lógica de juego completa** - Implementado
3. ✅ **Multijugador online** - Implementado con WebSockets
4. ✅ **UI básica funcional** - Implementado
5. ⏳ **Telemetría** - Endpoint creado, pendiente implementación completa

### Próximos Pasos (Post-MVP)

- [ ] Telemetría completa (% victorias por carta, uso de nuclear, etc.)
- [ ] Mejoras visuales y animaciones
- [ ] Sistema de reconexión
- [ ] Bots para testing
- [ ] Modo espectador

## 🐛 Problemas Conocidos

- Las trampas que requieren elección del jugador (como Bloqueo) se auto-resuelven por ahora
- No hay sistema de reconexión si un jugador se desconecta
- La UI es básica (MVP funcional, no diseño final)

## 📄 Licencia

MIT

---

**Desarrollado para validar el juego antes de la versión física impresa.**

