# 🔍 Verificar que el Servidor Esté Corriendo

Si ves el error "NetworkError when attempting to fetch resource", sigue estos pasos:

## 1. Verificar que el servidor esté corriendo

Abre una terminal y ejecuta:

```bash
cd server
npm run dev
```

Deberías ver:
```
🚀 Servidor corriendo en puerto 3001
```

## 2. Verificar que el puerto esté libre

Si el puerto 3001 está ocupado, verás un error. Puedes:

```bash
# Ver qué está usando el puerto 3001
lsof -i :3001

# O matar el proceso
kill -9 $(lsof -t -i:3001)
```

## 3. Probar el endpoint directamente

En otra terminal, prueba:

```bash
curl http://localhost:3001/api/stats
```

Deberías ver un JSON con las estadísticas. Si no funciona, el servidor no está corriendo correctamente.

## 4. Verificar CORS

El servidor debe tener CORS habilitado. Verifica en `server/index.js` que tenga:

```javascript
app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
}));
```

## 5. Verificar que el cliente esté en el puerto correcto

El cliente debe estar en `http://localhost:5173`. Verifica en `client/vite.config.js`.

## 6. Solución rápida

Si nada funciona, reinicia todo:

```bash
# Terminal 1 - Servidor
cd server
npm run dev

# Terminal 2 - Cliente  
cd client
npm run dev
```

Luego abre `http://localhost:5173` en el navegador.

