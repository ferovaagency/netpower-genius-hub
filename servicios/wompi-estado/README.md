# wompi-estado

Proyecto pequeño de Vercel que le pregunta a Wompi si un pago entró. No contiene la web.

- **Root Directory** en Vercel: `servicios/wompi-estado`
- **Variable de entorno**: `WOMPI_PRIVATE_KEY`, la llave privada de producción de Wompi (`prv_prod_...`). Va solo en Vercel, nunca en este repositorio, que es público.
- **Uso**: `GET /api/wompi-estado?reference=ORD-...` devuelve `{ status, reference, id }`. Sin llave responde 503 con `SIN_LLAVE`.
- La web lo encuentra con la variable `WOMPI_ESTADO_URL` (solo `https://` y el dominio de este proyecto).
