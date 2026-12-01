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
- Estado verificado: no se conocen variables adicionales necesarias en este momento.

## Servicios

- Se evita cualquier servicio de pago.
- Vercel se trata únicamente como objetivo de despliegue gratuito posible; sus límites pueden cambiar y deben revisarse antes del despliegue.

## Licencias

- Las dependencias deben revisar su licencia antes de incorporar nuevas funcionalidades.
- El uso de proyectos open source será referencia técnica, no una copia de código no revisada.
