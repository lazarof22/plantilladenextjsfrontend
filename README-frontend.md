Frontend Next.js (App Router) + Material UI — integración con backend

Requisitos
- Node.js 18+
- En la carpeta `frontend` del repo

Instalación
```bash
cd frontend
npm install
# instala MUI si no está presente
npm install @mui/material @emotion/react @emotion/styled axios
```

Variables de entorno
- `NEXT_PUBLIC_API_URL` — URL base de tu backend (por ejemplo `http://localhost:3000`)

Ejecución
```bash
cd frontend
npm run dev
```

Archivos creados
- `frontend/utils/api.ts` — cliente axios configurado con `NEXT_PUBLIC_API_URL` y token en localStorage
- `frontend/components/Layout.tsx` — layout básico con MUI
- `frontend/app/login/page.tsx` — formulario de login que llama `POST /api/auth/login`
- `frontend/app/dashboard/page.tsx` — dashboard que llama `GET /api/reports/dashboard`
- `frontend/app/products/page.tsx` — lista de productos que llama `GET /api/inventory/products`

Notas
- Ajusta los endpoints en `utils/api.ts` si tu backend no tiene prefijo `/api`.
- El login asume que el backend devuelve un token en `accessToken` o `token` o directamente en `data`.
- Puedo seguir integrando más vistas (ventas, compras, POS) si quieres.
