#!/bin/bash

echo "🚀 Iniciando RPS Tactics MVP..."
echo ""

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado. Por favor instala Node.js 18+"
    exit 1
fi

# Instalar dependencias si no existen
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias del proyecto raíz..."
    npm install
fi

if [ ! -d "server/node_modules" ]; then
    echo "📦 Instalando dependencias del servidor..."
    cd server && npm install && cd ..
fi

if [ ! -d "client/node_modules" ]; then
    echo "📦 Instalando dependencias del cliente..."
    cd client && npm install && cd ..
fi

echo ""
echo "✅ Dependencias instaladas"
echo ""
echo "🌐 Iniciando servidor y cliente..."
echo "   - Servidor: http://localhost:3001"
echo "   - Cliente:  http://localhost:5173"
echo ""
echo "Presiona Ctrl+C para detener"
echo ""

npm run dev

