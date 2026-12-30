# wompi-estado

Proyecto pequeño de Vercel con lo que la web necesita y no puede guardar: la llave privada de Wompi, la clave del correo y la llave de la IA. No contiene la web.

- **Root Directory** en Vercel: `servicios/wompi-estado`
- Las claves van solo en las variables de entorno de Vercel, nunca en este repositorio, que es público.

## Pagos: `api/wompi-estado`

- **Variable**: `WOMPI_PRIVATE_KEY`, la llave privada de producción de Wompi (`prv_prod_...`).
- **Uso**: `GET /api/wompi-estado?reference=ORD-...` devuelve `{ status, reference, id }`. Sin llave responde 503 con `SIN_LLAVE`.
- La web lo encuentra con la variable `WOMPI_ESTADO_URL` (solo `https://` y el dominio de este proyecto).

## Correos al cliente: `api/correo`

- **Variable**: `CORREO_CLAVE`, la clave del buzón `marketing@netpowerit.co` del cPanel.
- Lo llama la base con un código de un solo uso y él envía el correo del pedido. No acepta direcciones ni textos. `GET /api/correo` dice si la clave está puesta.
- Los textos están en `lib/texto-correo.js`. Las reglas (a quién, cuándo, topes) y el interruptor de encendido, en `supabase/migrations/20261229190000_correos_al_cliente.sql`.

## Ventas a Google Analytics: `api/ga4-venta`

- **Variable**: `GA4_API_SECRET`, el secreto de Measurement Protocol del flujo web de GA4 (Administrar > Flujos de datos > netpowerit.co > Secretos de API).
- Lo llama la base con un código de un solo uso cuando un pedido queda pagado o cuando se marca una venta de WhatsApp con su valor. No manda datos de la persona. `GET /api/ga4-venta` dice si el secreto está puesto.
- Las reglas están en `supabase/migrations/20261230170000_ventas_a_ga4.sql`.

## IA: `api/ia`

- **Variable**: `ANTHROPIC_API_KEY`, la llave de la API de Claude. Va solo en Vercel, nunca en este repositorio. Conviene que sea de un *workspace* propio de Netpower en Claude Console, con un límite de gasto mensual: el chat es público.
- **Uso**: `POST /api/ia` con `accion`: `chat` (Neti, público), `generate-product-sheet`, `generate-description` o `generate-blog-post` (piden la sesión de un administrador). `GET /api/ia` dice si la llave está puesta.
- La web lo llama por su propio `/api/ia`. Sin llave, sin crédito o con un error responde 503 y la web usa las funciones de Lovable de siempre (`src/lib/ia.ts`), que gastan créditos de Lovable.
- Las instrucciones están en `lib/instrucciones-ia.js`.
