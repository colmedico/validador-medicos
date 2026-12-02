# Validador de médico

Web para celular que consulta `medico_por_matricula_v2.php` y muestra si una **matrícula** o un **DNI** corresponde a un médico activo.
Muestra solo nombre, matrícula y foto: el endpoint es público y **no devuelve DNI ni mail**.

No necesita credenciales ni variables de entorno.

## Uso local
```
npm install
npm run dev
```
Abre en `http://localhost:5173` (con `--host` también desde el celular, en la misma red).

## Publicar en GitHub Pages
1. Subir esta carpeta a un repositorio de GitHub (rama `main`).
2. **Settings → Pages → Source: GitHub Actions**.
3. Cada push a `main` publica en `https://<usuario>.github.io/<repo>/`.

El endpoint acepta consultas desde cualquier origen, no hace falta configurar nada más en el servidor.

## Endpoint
La URL está en `src/config.js`.
- `?matricula=1234` o `?dni=12345678` (con o sin puntos).
- Límite: 120 consultas por minuto por IP (responde 429 si se supera).
# validador-medicos
