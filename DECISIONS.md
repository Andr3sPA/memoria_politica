# Decisiones técnicas

## Plataforma

- Se adopta Next.js con App Router y TypeScript para una aplicación web adecuada a Vercel.
- Motivo: soporte directo de Vercel, con el esqueleto estático primero y persistencia mediante Neon en una fase posterior.
- Estado: propuesta inicial; pendiente validación por el build real.

## Base de datos

- Neon PostgreSQL es la base de datos principal seleccionada para las fases de persistencia e integración.
- El esqueleto actual sigue siendo estático y no usa Neon.
- `DATABASE_URL` será necesaria cuando se implemente y pruebe la conexión.
- Para despliegues serverless, se prefiere la cadena pooled que Neon ofrece desde Console → Connect; la selección de driver y el esquema se resolverán al implementar.
- El plan Free consultado cuesta $0/mes y no requiere tarjeta; incluye límites de compute, almacenamiento y transferencia que deben vigilarse. Se registran valores y fecha en `docs/DATA_SOURCES.md`.
- No se habilitará un plan de pago sin autorización explícita.

## Alcance

- No habrá cuentas, sesiones, autenticación, comentarios ni contenido aportado por visitantes.
- Motivo: reducir riesgos, almacenamiento de datos personales y superficie de moderación.

## Datos

- No se introducirán datos políticos sin URL, fecha, licencia o fuente oficial verificable.
- Los datos reales se separarán de texto editorial y se conservará su procedencia.

## Variables de entorno

- El esqueleto no requiere credenciales.
- `.env` y `.env.local` se ignorarán.
- No se requiere `DATABASE_URL` para el código actual ni para desplegar el esqueleto estático.
- Al implementar la integración Neon, `DATABASE_URL` debe configurarse como secreto; nunca debe compartirse ni versionarse.
- No obtener credenciales de APIs políticas todavía; no se ha seleccionado el conjunto fuente y las consultas públicas Socrata pueden ser anónimas.
- `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA` son nombres indicados por el usuario, pero ninguna referencia en el código los consume y no se ha verificado su servicio. No se consideran requisitos hasta confirmar una integración.
- Estado verificado: ninguna variable es necesaria para el código actual.

## Servicios

- Se evita cualquier servicio de pago.
- Vercel se trata únicamente como objetivo de despliegue gratuito posible; sus límites pueden cambiar y deben revisarse antes del despliegue.

## Licencias

- Las dependencias deben revisar su licencia antes de incorporar nuevas funcionalidades.
- El uso de proyectos open source será referencia técnica, no una copia de código no revisada.
