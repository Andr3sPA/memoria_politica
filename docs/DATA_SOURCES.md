# Fuentes de datos

Este documento registra únicamente fuentes identificadas. No certifica disponibilidad, formato, calidad ni vigencia sin una revisión por conjunto.

## Prioridad 1: fuentes oficiales colombianas

### Portal Nacional de Datos Abiertos

- URL: https://www.datos.gov.co/
- Términos: https://herramientas.datos.gov.co/terminos
- Tipo: portal institucional de datos abiertos.
- Uso posible: reutilización libre con cita de fuente y fecha de actualización cuando aparezca en el dato original.
- Limitación: las condiciones específicas pueden variar por conjunto; revisar metadatos y la entidad publicadora.
- Tecnología observada: el portal indica que está powered by Socrata. La disponibilidad de API y su uso anónimo dependen del conjunto y endpoint que se seleccione.
- Estado: investigado; sin conjunto ni integración seleccionados.

#### Posible acceso a API Socrata (condicional)

- Documentación: https://dev.socrata.com/docs/app-tokens
- Consultas: https://dev.socrata.com/consumers/getting-started.html
- Autenticación: la documentación permite consultas públicas sencillas sin app token; un token permite atribuir el tráfico a una aplicación y obtener un mayor margen de solicitudes.
- Obtención: registrar un app token desde un perfil de Socrata. La guía de inicio enlaza también el registro de cuenta y menciona hasta 1.000 solicitudes por hora; la página de tokens vigente no fija una cifra y advierte que los límites pueden cambiar. Por esa diferencia, no se debe asumir una cuota estable.
- Coste: las páginas consultadas no establecen el precio de un token ni un plan gratuito contractual. No se afirma que el servicio tenga una cuota gratuita garantizada.
- Alternativa sin credenciales: hacer consultas públicas sencillas sin token, si el conjunto/endpoint lo permite, o evaluar una descarga pública directa cuando se elija y se compruebe el conjunto.
- Variable prevista, todavía no utilizada: `SOCRATA_APP_TOKEN`. Solo añadirla al entorno si se selecciona una fuente Socrata, se implementa su integración y el acceso anónimo resulta insuficiente.
- Estado: no generar ni configurar este token todavía.

### Registraduría Nacional del Estado Civil

- URL histórica: https://cedae.registraduria.gov.co/datos-para-la-democracia/resultados-electorales/explora-datos
- URL de observatorio: https://observatorio.registraduria.gov.co/views/electoral/historicos-resultados.php
- Tipo: resultados y históricos electorales oficiales.
- Uso posible: descarga de bases históricas anunciadas por la propia Registraduría.
- Limitación: confirmar formato, esquema, fecha, cobertura y términos específicos de cada descarga antes de importar.
- Credenciales: no se ha identificado una API key necesaria en la información consultada; falta revisar el conjunto y su método concreto de descarga antes de afirmarlo para una integración.
- Estado: investigado; sin datos cargados ni credenciales requeridas confirmadas.

## Referencias académicas e independientes

### Congreso Visible

- URL: https://congresovisible.uniandes.edu.co/
- Sobre el proyecto: https://congresovisible.uniandes.edu.co/quesomos/
- Tipo: observatorio académico independiente de actividad legislativa.
- Licencia/condiciones: pendiente de revisión por conjunto o página antes de reutilizar contenido.
- Estado: investigado como referencia; sin integración implementada.

## Referencias open source

### elecciones-abiertas-colombia

- URL: https://github.com/dfmarulanda/elecciones-abiertas-colombia
- Licencia publicada por el proyecto: AGPL-3.0.
- Valor técnico: trazabilidad, separación de preconteo y escrutinio, preservación de procedencia y auditoría.
- Limitación: el contenido puede cambiar; revisar el repositorio y su licencia completa antes de reutilizar código.
- Estado: referencia estudiada; no se ha copiado ni integrado código.

## Servicios de plataforma

### Vercel

- URL: https://vercel.com/docs/pricing
- Uso previsto: plataforma de despliegue, sin integraciones de pago.
- Limitación: los límites y cargos pueden cambiar y deben revisarse antes de desplegar.
- Variables: la aplicación estática actual no necesita variables en el proyecto Vercel. Cuando haya una integración, Vercel permite configurarlas por entorno en sus ajustes de Environment Variables; los cambios aplican a nuevos despliegues.
- Estado: pendiente de configuración por el propietario del proyecto.

### Base de datos

- Estado: no hay proveedor seleccionado ni base de datos implementada.
- Variables/credenciales: ninguna confirmada. No crear una cuenta o credenciales de Neon u otro proveedor hasta que el modelo de datos y la necesidad de persistencia estén aprobados.

## Reglas para futuras incorporaciones

1. Registrar fuente primaria y URL exacta.
2. Registrar entidad responsable y fecha.
3. Revisar licencia o términos específicos.
4. Conservar archivo original o método reproducible de descarga.
5. Registrar transformaciones y validaciones.
6. Marcar incertidumbre o calidad desconocida.
7. No presentar preconteos como resultados jurídicamente válidos.

## Incertidumbres

- No se ha confirmado el primer conjunto a importar.
- No se ha definido si existirá API propia.
- No se han probado límites de descarga de las fuentes.
- No se han revisado términos específicos de conjuntos individuales.
- Los documentos de Socrata consultados no concuerdan sobre una cifra fija de solicitudes; verificar el límite vigente al implementar.
- No se ha verificado un precio ni una cuota gratuita contractual para app tokens de Socrata.

## Variables de entorno según fase

| Fase | Variable | Estado |
| --- | --- | --- |
| Esqueleto y despliegue estático actuales | Ninguna | No requiere credenciales |
| Primera fuente de datos | Ninguna confirmada | Seleccionar conjunto, revisar formato/licencia y método primero |
| Posible API Socrata | `SOCRATA_APP_TOKEN` | Opcional y condicional; no se usa ni se debe obtener todavía |
| Base de datos | Ninguna | Proveedor no elegido; no obtener credenciales todavía |
