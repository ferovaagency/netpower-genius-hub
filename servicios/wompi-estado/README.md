# wompi-estado

Proyecto pequeño de Vercel con lo que la web necesita y no puede guardar: la llave privada de Wompi y la clave del correo. No contiene la web.

- **Root Directory** en Vercel: `servicios/wompi-estado`
- Las claves van solo en las variables de entorno de Vercel, nunca en este repositorio, que es público.

## Pagos: `api/wompi-estado`

- **Variable**: `WOMPI_PRIVATE_KEY`, la llave privada de producción de Wompi (`prv_prod_...`).
- **Uso**: `GET /api/wompi-estado?reference=ORD-...` devuelve `{ status, reference, id }`. Sin llave responde 503 con `SIN_LLAVE`.
- La web lo encuentra con la variable `WOMPI_ESTADO_URL` (solo `https://` y el dominio de este proyecto).

## Correos al cliente: `api/correo`

- **Variable**: `CORREO_CLAVE`, la clave del buzón `pedidos@netpowerit.co` del cPanel.
- Lo llama la base con un código de un solo uso y él envía el correo del pedido. No acepta direcciones ni textos. `GET /api/correo` dice si la clave está puesta.
- Los textos están en `lib/texto-correo.js`. Las reglas (a quién, cuándo, topes) y el interruptor de encendido, en `supabase/migrations/20261229190000_correos_al_cliente.sql`.
