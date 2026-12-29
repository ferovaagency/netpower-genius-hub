# wompi-estado

Proyecto pequeño de Vercel que le pregunta a Wompi si un pago entró. No contiene la web.

- **Root Directory** en Vercel: `servicios/wompi-estado`
- **Variable de entorno**: `WOMPI_PRIVATE_KEY`, la llave privada de producción de Wompi (`prv_prod_...`). Va solo en Vercel, nunca en este repositorio, que es público.
- **Uso**: `GET /api/wompi-estado?reference=ORD-...` devuelve `{ status, reference, id }`. Sin llave responde 503 con `SIN_LLAVE`.
- La web lo encuentra con la variable `WOMPI_ESTADO_URL` (solo `https://` y el dominio de este proyecto).

## IA: `api/ia`

- **Variable**: `ANTHROPIC_API_KEY`, la llave de la API de Claude. Va solo en Vercel, nunca en este repositorio. Conviene que sea de un *workspace* propio de Netpower en Claude Console, con un límite de gasto mensual: el chat es público.
- **Uso**: `POST /api/ia` con `accion`: `chat` (Neti, público), `generate-product-sheet`, `generate-description` o `generate-blog-post` (piden la sesión de un administrador). `GET /api/ia` dice si la llave está puesta.
- La web lo llama por su propio `/api/ia`. Sin llave, sin crédito o con un error responde 503 y la web usa las funciones de Lovable de siempre (`src/lib/ia.ts`), que gastan créditos de Lovable.
- Las instrucciones están en `lib/instrucciones-ia.js`.
