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

#### Variables de API indicadas por el usuario

- Nombres: `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA`.
- Verificación: una búsqueda del código fuente no encontró referencias que las lean. No se ha confirmado a qué API/servicio corresponden ni que sean necesarias para el portal Datos.gov.co.
- Uso actual: el código fuente actual no lee variables de entorno; esos nombres no se consumen y no son necesarios para el sitio estático ni para la futura conexión Neon.
- Acción: mantener cualquier valor real en privado; no publicarlo en Git, Vercel ni chat. Solo incorporar estas variables a una integración después de confirmar el servicio y sus instrucciones oficiales.
- Alternativa: la documentación de Socrata permite consultas públicas sencillas sin app token; la fuente política todavía no está elegida.

### Registraduría Nacional del Estado Civil

- URL histórica: https://cedae.registraduria.gov.co/datos-para-la-democracia/resultados-electorales/explora-datos
- URL de observatorio: https://observatorio.registraduria.gov.co/views/electoral/historicos-resultados.php
- Descarga de Congreso 2026 enlazada por el visor: https://observatorio.registraduria.gov.co/anexos/MMV_CONGRESO_2026.zip
- Tipo: resultados y históricos electorales oficiales.
- Evidencia consultada el 2026-12-01: el visor oficial describe archivos descargables de resultados y enlaza archivos ZIP; para Congreso 2026 describe CSV separados por departamento. Un GET anónimo al enlace ZIP respondió con contenido de tipo ZIP; una petición HEAD al mismo enlace respondió HTTP 500, por lo que la disponibilidad debe comprobarse mediante GET al implementar.
- Derechos/condiciones: la página advierte que su contenido está protegido por derechos de autor y exige citar autor, título, sitio, URL y fecha de acceso. También remite a términos adicionales que no se pudieron verificar. No se encontró una licencia explícita que autorice republicar un archivo concreto.
- Limitación: revisar términos, esquema, fecha, cobertura y posible información personal de cada descarga antes de procesarla; no presentar el preconteo como resultado con validez jurídica.
- Credenciales: no se ha identificado una API key necesaria en la información consultada; falta revisar el conjunto y su método concreto de descarga antes de afirmarlo para una integración.
- Estado: enlazada en la página `/fuentes`; sin datos cargados ni redistribuidos. Una integración de datos queda pendiente de aclarar los derechos aplicables.
- Atribución de consulta: Registraduría Nacional del Estado Civil, “Visor histórico de resultados electorales”, Observatorio Electoral, URL del visor y fecha de consulta 2026-12-01.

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

### Google Gemini API (asistencia editorial opcional)

- Documentación del modelo: https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite
- Precios: https://ai.google.dev/gemini-api/docs/pricing
- Cuotas: https://ai.google.dev/gemini-api/docs/rate-limits
- Términos: https://ai.google.dev/gemini-api/docs/terms
- Obtención de clave: https://aistudio.google.com/apikey
- Uso previsto: una herramienta local, explícita y manual para crear un borrador editorial de una oración desde un fragmento previamente revisado. No se usa en la web, no corre por visita y no publica automáticamente.
- Modelo verificado el 2026-12-01: `gemini-3.1-flash-lite`, estable según la ficha oficial (actualizada en mayo de 2026), adecuado para tareas ligeras de texto. La tabla consultada muestra $0 por tokens en Free Tier y, en Standard de pago, $0.25 por millón de tokens de entrada y $1.50 por millón de salida. Gemini 3.5 Flash-Lite publica $0.30 y $2.50 respectivamente; 3.1 se eligió por costo menor. Precios sujetos a cambio.
- Cuota: Google mide por proyecto RPM/TPM/RPD; los límites cambian por modelo, nivel y estado del proyecto y la capacidad real no está garantizada. Consultar los límites vigentes del proyecto en https://aistudio.google.com/rate-limit?timeRange=last-28-days. La herramienta hace como máximo una llamada por ejecución y no reintenta; la caché evita repetir el mismo fragmento.
- Protección de costos: el modo local solo llama con `GEMINI_API_KEY` y `GEMINI_BILLING_MODE=free`. Antes de establecer el segundo valor, el operador debe revisar que el proyecto no tenga facturación activa y confirmar el nivel gratuito. Es una condición manual, no un mecanismo técnico que impida que Google facture; ningún uso de pago está autorizado.
- Uso de datos: los términos vigentes consultados el 2026-12-01 dicen que el nivel gratuito puede usar las entradas y respuestas para mejorar/desarrollar productos y que revisores humanos pueden leerlas; prohíben enviar información sensible, confidencial o personal. No enviar datos identificables, incluyendo frases atribuidas o contexto que identifique a una persona. La opción de pago no usa prompts/respuestas para mejorar los productos, pero no se implementa ni autoriza.
- Edad y producto: los términos exigen que quien usa la API tenga 18 años o más y prohíben ofrecer API Clients dirigidos a menores o probablemente accesibles por ellos. Por ello, Gemini no se integra en la web pública de Memoria Política; la herramienta es únicamente editorial e interna.
- Entrada: solo HTTPS desde `www.datos.gov.co`, con revisión declarada de fuente, derechos de reutilización y privacidad; fragmento máximo 1.600 caracteres. La herramienta no demuestra que esas revisiones sean correctas. Todavía no hay dataset seleccionado, licencia específica validada ni fragmentos aprobados, así que no debe ejecutarse con datos reales.
- Salida: una oración de hasta 180 caracteres, cita adjunta por separado, guardado local como `draft_for_human_review`; un editor debe comprobar fidelidad y atribución antes de cualquier publicación. La caché en `.cache/gemini-summaries/` conserva solo salida, no la entrada, y está ignorada por Git.
- Variables: `GEMINI_API_KEY` (clave privada local, no se copia al navegador ni a Git) y `GEMINI_BILLING_MODE=free` (confirmación manual; no usar si no se verificó el nivel). Ninguna es necesaria para la web estática. Sin ellas el comando informa que Gemini está deshabilitado.
- Estado: integración manual preparada y probada con respuestas simuladas; sin conexión real, sin uso de la clave del usuario, sin llamadas a Google durante pruebas, y bloqueada para datos hasta escoger fuente y revisar derechos/privacidad.

### Vercel

- URL: https://vercel.com/docs/pricing
- Uso previsto: plataforma de despliegue, sin integraciones de pago.
- Limitación: los límites y cargos pueden cambiar y deben revisarse antes de desplegar.
- Variables: la aplicación estática actual no necesita variables en el proyecto Vercel. Cuando haya una integración, Vercel permite configurarlas por entorno en sus ajustes de Environment Variables; los cambios aplican a nuevos despliegues.
- Estado: pendiente de configuración por el propietario del proyecto.

### Base de datos

- Proveedor principal seleccionado: Neon PostgreSQL. La integración no está implementada.
- Documentación: https://neon.com/docs/connect/connect-from-any-app
- Precios y límites: https://neon.com/pricing
- Verificación: documentación consultada el 2026-11-30; la página de precios indica última actualización 2026-11-04. Los límites y precios pueden cambiar; verificar antes de crear el proyecto.
- Plan Free publicado al verificar: $0/mes, permanente y sin tarjeta de crédito; 100 CU-hours por proyecto, 1 GB de almacenamiento Postgres por proyecto (20 GB por cuenta), 5 GB de transferencia pública por proyecto, scale-to-zero tras 5 minutos y hasta 10 branches por proyecto.
- Pago: la página publica Launch pay-as-you-go; entre sus cargos indica $0.106/CU-hour y $0.35/GB-month de almacenamiento. El uso del plan de pago requiere autorización explícita y no está configurado.
- Limitaciones: las cuotas del plan Free son límites reales para prototipos y pueden cambiar; verificar la página oficial antes de crear el proyecto y durante el uso. Una app serverless puede agotar CU-hours/transferencia o sufrir pausas por scale-to-zero.
- Obtener conexión: Neon Console → **Connect**; seleccionar branch, compute, database y role. La consola muestra la cadena de conexión. Neon ofrece pooled por defecto; se recomienda la conexión pooled para más concurrencia serverless. Usar cadena directa solo si el driver/operación lo requiere.
- Variable para la futura integración: `DATABASE_URL`, cadena completa con credenciales, requerida cuando se implemente la conexión. En local, guardar en `.env.local`; en Vercel, crear como Secret al habilitar la integración. No pegarla en issues/chat ni versionarla.
- Estado: proveedor seleccionado; base, driver, esquema y conexión aún no implementados. Ningún código lee `DATABASE_URL` actualmente; no es necesaria para el esqueleto estático.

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
- Los términos adicionales de Registraduría no pudieron consultarse: el enlace institucional respondió HTTP 403 el 2026-12-01.
- No se ha revisado una licencia de reutilización para un archivo electoral concreto; no redistribuir los archivos hasta hacerlo.
- Los documentos de Socrata consultados no concuerdan sobre una cifra fija de solicitudes; verificar el límite vigente al implementar.
- No se ha verificado un precio ni una cuota gratuita contractual para app tokens de Socrata.

## Variables de entorno según fase

| Fase | Variable | Estado |
| --- | --- | --- |
| Esqueleto y despliegue estático actuales | Ninguna | No requiere credenciales |
| Primera fuente de datos | Ninguna confirmada | Seleccionar conjunto, revisar formato/licencia y método primero |
| Base de datos Neon | `DATABASE_URL` | Necesaria al implementar la conexión; se puede preparar en Neon Console, pero no es necesaria para desplegar el esqueleto |
| Posible API Socrata | Ninguna | Aún no se necesita; los conjuntos públicos pueden permitir consultas anónimas. No obtener token antes de elegir fuente |
| Nombres `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA` indicados por el usuario | Ninguna consumida | El código no los lee; el servicio de destino no está verificado. No configurar |
