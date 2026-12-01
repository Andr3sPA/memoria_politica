# Decisiones técnicas

## Plataforma

- Se adopta Next.js con App Router y TypeScript para una aplicación web adecuada a Vercel.
- Motivo: soporte directo de Vercel, buena base para contenido estático y extensiones futuras sin introducir una base de datos prematuramente.
- Estado: propuesta inicial; pendiente validación por el build real.

## Alcance

- No habrá cuentas, sesiones, autenticación, comentarios ni contenido aportado por visitantes.
- Motivo: reducir riesgos, almacenamiento de datos personales y superficie de moderación.

## Datos

- No se introducirán datos políticos sin URL, fecha, licencia o fuente oficial verificable.
- Los datos reales se separarán de texto editorial y se conservará su procedencia.

## Variables de entorno

- El esqueleto no requiere credenciales.
- `.env` y `.env.local` se ignorarán.
- No se solicitarán credenciales hasta que exista una integración que las necesite.
- `SOCRATA_APP_TOKEN` se documenta solo como una variable opcional futura: las consultas públicas de Socrata pueden ser anónimas y aún no se ha elegido el conjunto fuente.
- No se ha seleccionado proveedor de base de datos; no crear credenciales de Neon ni de otro servicio todavía.
- Estado verificado: no se necesitan variables para el código actual ni para desplegar el esqueleto estático.

## Servicios

- Se evita cualquier servicio de pago.
- Vercel se trata únicamente como objetivo de despliegue gratuito posible; sus límites pueden cambiar y deben revisarse antes del despliegue.

## Licencias

- Las dependencias deben revisar su licencia antes de incorporar nuevas funcionalidades.
- El uso de proyectos open source será referencia técnica, no una copia de código no revisada.
