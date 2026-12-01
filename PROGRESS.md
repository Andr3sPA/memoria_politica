# Progreso

## Estado actual

Esqueleto Next.js funcional creado y verificado.

## Completado

- Inspección del repositorio vacío.
- Verificación de Node.js disponible.
- Investigación inicial de fuentes oficiales gratuitas.
- Investigación inicial de proyectos open source y licencias relevantes.
- Esqueleto Next.js con TypeScript y Tailwind.
- Página pública inicial sin datos políticos inventados.
- `.gitignore`, `.env.example` y pruebas de protección de entorno.
- Aclaración de `.env.example`: ninguna variable requerida hoy; `DATABASE_URL` documentada como necesaria para la futura conexión Neon.
- `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA` documentadas solo como placeholders comentados; no están consumidas ni verificadas.
- `npm test`: 3 pruebas aprobadas.
- `npm run lint`: aprobado.
- `npm run build`: aprobado; rutas `/` y `/_not-found` generadas como estáticas.

## Pendiente

- Seleccionar un conjunto oficial real para importar.
- Definir esquema y conectar Neon PostgreSQL mediante `DATABASE_URL`.
- Implementar pipeline de procedencia.
- Implementar interfaz de consulta.
