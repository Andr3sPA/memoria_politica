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
- Estado: investigado; hay perfiles y registros de asistencia minimizados en archivos estáticos del repositorio. Las rutas públicas no consultan esta API al recibir visitas. Otros candidatos permanecen pendientes de revisión.

#### Candidato: Divipole Elecciones Territoritoriales 2023 con georreferenciación

- Ficha: https://www.datos.gov.co/d/mv2e-prx5
- Identificador Socrata: `mv2e-prx5`.
- Entidad/atribución en metadatos: Registraduría Nacional del Estado Civil, Bogotá D.C.; publicador “datos abiertos RNEC”; procedencia marcada `official`.
- Cobertura/contenido: conjunto de puestos e instalaciones usadas para elecciones territoriales de 2023; campos declarados incluyen departamento, municipio, puesto, comuna, dirección, latitud, longitud y tipos de elección. No son resultados electorales.
- Fechas de metadatos revisadas el 2026-12-01: creación 2023-10-10; actualización de datos indicada 2023-10-11; metadatos actualizados 2026-05-18.
- Licencia específica declarada por el catálogo (revisada en el API oficial el 2026-12-02): `CC_40_BY_SA`, mostrada como Creative Commons Atribución/Reconocimiento-CompartirIgual 4.0 Internacional. Texto legal: https://creativecommons.org/licenses/by-sa/4.0/legalcode.es. Para reutilizar: dar crédito y enlace a licencia, indicar cambios y licenciar las adaptaciones bajo CC BY-SA 4.0 o compatible. Los términos generales del portal (revisados el 2026-12-02) permiten usos comerciales y no comerciales, y piden la cita “Fuente: Portal de Datos Abiertos www.datos.gov.co” y conservar la fecha de última actualización cuando exista.
- Alcance legal: la ficha declara la licencia, pero esta no resuelve por sí sola posibles derechos de privacidad u otros derechos. La licencia CC BY-SA 4.0 no concede derechos de privacidad ni derechos personales; los términos del portal prohíben publicar datos personales sin autorización, datos privados/sensibles e información reservada. El conjunto describe instalaciones públicas y privadas, direcciones y coordenadas, por lo que la licencia declarada no basta para aprobar su publicación.
- Acceso y formato comprobados el 2026-12-02: `https://www.datos.gov.co/resource/mv2e-prx5.json` respondió con JSON a una consulta GET agregada sin token. Una consulta `count(*)` devolvió 12.922 el 2026-12-01; el valor puede cambiar si se actualiza el conjunto.
- Revisión de metadatos oficiales el 2026-12-02: los campos declarados incluyen `direccion`, `latitud` y `longitud`. Los valores extremos almacenados en los metadatos de latitud/longitud están fuera de los límites geográficos, corroborando que se necesita resolver los valores anómalos antes de mapearlos. Esto no identifica los registros afectados ni aporta una regla autorizada para corregirlos o excluirlos.
- API/quota: la documentación vigente de Socrata describe SODA v3 en `/api/v3/views/{id}/query.json` y exige autenticación de usuario o app token para consultas v3. El endpoint legado `/resource/{id}.json` de este conjunto sí respondió anónimamente. La documentación de app tokens indica que consultas simples anónimas pueden hacerse, pero comparten un umbral más bajo basado en IP y pueden recibir HTTP 429; los límites cambian y no se afirma una cuota fija. No se obtuvo token y no se debe cargar el endpoint por visita.
- Control de calidad: una consulta agregada del 2026-12-02 encontró 8 filas donde latitud está fuera de [-90, 90] o longitud fuera de [-180, 180]. `npm run data:audit:coordinates` repite solo este conteo con una petición al endpoint oficial; la respuesta contiene el agregado, no filas. No publica datos, no verifica otros aspectos de calidad o privacidad y no cambia la aprobación del manifiesto. No publicar mapas ni usar coordenadas originales hasta identificar un tratamiento válido para esos registros; validar también puntos cero y plausibilidad geográfica.
- Comprobación de deriva: `npm run data:check-source-metadata` consulta el objeto de metadatos oficial de `mv2e-prx5` y exige que licencia, publicador y acceso público coincidan con la revisión registrada. No descarga registros, no reemplaza los términos vigentes ni revisa privacidad/calidad, y no cambia el manifiesto.
- Guardia de esquema: `npm run data:check-source-schema -- --input <snapshot.json> --manifest <manifiesto.json>` requiere `sourceFields.allowed` y `sourceFields.required` explícitos. Rechaza campos desconocidos o requeridos faltantes, acepta JSON local de hasta 32 MiB y solo devuelve conteos. No infiere campos personales, no imprime valores/rutas ni aprueba el manifiesto actual.
- Estado: candidato para la primera integración; solo se publicó su ficha y enlace, y existe una auditoría local de un único agregado. No se han importado ni redistribuido filas. Pendiente resolver calidad de coordenadas, revisar privacidad, establecer versión reproducible y atribuir transformaciones. No se configura `DATABASE_URL` ni otra credencial para el acceso probado.
- Evidencia aún necesaria antes de aprobar: documentar para cada dirección/coordenada si la ubicación corresponde a un lugar público o privado y cuál es el fundamento para publicar esos datos; acordar con revisión responsable qué campos/filas excluir o cómo tratarlos cuando no haya base suficiente. También se requiere obtener una copia por un método autorizado, fijar esquema y versión, identificar los registros con coordenadas inválidas y aprobar una regla reproducible de corrección o exclusión, conservando trazabilidad. El portal no acredita esas decisiones para el proyecto.
- Procedencia estructurada: `data/manifests/mv2e-prx5.json` registra fuente, licencia declarada, fecha de consulta, bloqueos de calidad y privacidad y el hecho de que no se importaron filas. Puede validarse localmente con `npm run data:validate -- --input data/manifests/mv2e-prx5.json`; este chequeo no demuestra que los datos sean seguros para importar.
- El validador solo permite marcar la ingestión `ready` o `completed` si los derechos están verificados y calidad y privacidad están aprobadas; `completed` requiere `imported: true`. Esto valida consistencia del manifiesto, no revisa evidencia ni importa datos.

#### Posible acceso a API Socrata (condicional)

- Documentación: https://dev.socrata.com/docs/endpoints.html, https://dev.socrata.com/docs/queries/ y https://dev.socrata.com/docs/app-tokens.html
- Autenticación/versiones: la documentación actual describe SODA v3 en `/api/v3/views/{id}/query.json`, que requiere autenticación de usuario o app token. La página de app tokens indica que consultas sencillas anónimas pueden seguirse haciendo; se someten a un umbral más bajo compartido por dirección IP.
- Acceso observado: el endpoint legado `/resource/mv2e-prx5.json` respondió sin token a GET agregado el 2026-12-02. No generalizar a otros conjuntos/endpoints ni asumir que la compatibilidad seguirá indefinidamente.
- Límites: la documentación de app tokens advierte de 429 para tráfico anónimo y reserva el derecho de modificar límites. No se infiere una cuota fija o contractual del valor antiguo de otras guías.
- Coste: la documentación consultada no establece un precio por app token. No se afirma una cuota gratuita garantizada.
- Variable prevista pero no usada: `SOCRATA_APP_TOKEN`. No se necesita para las consultas anónimas comprobadas; solo considerar si una integración posterior usa SODA v3 o el límite anónimo resulta insuficiente, con revisión de términos/costos.
- Estado: no generar ni configurar token ahora; evitar peticiones por visita.

#### Variables de API indicadas por el usuario

- Nombres: `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA`.
- Verificación: una búsqueda del código fuente no encontró referencias que las lean. No se ha confirmado a qué API/servicio corresponden ni que sean necesarias para el portal Datos.gov.co.
- Uso actual: la web no las consume y no son necesarias para el sitio estático ni la consulta probada al portal; el comando Gemini usa otras variables para su modo local opcional.
- Acción: mantener cualquier valor real en privado; no publicarlo en Git, Vercel ni chat. Solo incorporar estas variables a una integración después de confirmar el servicio y sus instrucciones oficiales.
- Alternativa: la consulta al conjunto candidato `mv2e-prx5` respondió sin token; esas variables siguen sin estar vinculadas a la integración.

#### Candidato adicional: Directorio de senadores de la República

- Ficha: https://www.datos.gov.co/d/sjwx-dr6n
- Identificador Socrata: `sjwx-dr6n`.
- Entidad/atribución: Senado de la República. Procedencia oficial marcada por el catálogo.
- Licencia declarada: CC BY-SA 4.0, con misma obligación de atribución, enlace, indicación de cambios y compartir adaptaciones bajo licencia compatible.
- Cobertura observada en metadatos: directorio histórico del periodo 2018–2022; 106 registros declarados. Campos conocidos incluyen nombre, partido, periodo, género, departamento y ciudad de nacimiento, año de nacimiento, votos, comisiones, correo electrónico, teléfono, extensión, página web y redes sociales.
- Estado: no aprobado para perfiles ni importación. Falta confirmar una versión actualizada y revisar por campo si datos personales, nacimiento, contacto y redes pueden publicarse o deben excluirse/anonymizarse. La licencia declarada no sustituye la revisión de privacidad.
- API: el endpoint JSON fue identificado como `https://www.datos.gov.co/resource/sjwx-dr6n.json`. No se consultaron ni importaron filas en esta revisión; no se debe publicar el conjunto hasta completar calidad, privacidad y aprobación de ingestión.
- Manifiesto: `data/manifests/sjwx-dr6n.json` registra derechos declarados, calidad bloqueada, privacidad bloqueada e ingestión bloqueada. El validador no convierte esta fuente en aprobada.

#### Perfiles publicados: Representantes a la Cámara, periodo 2026–2027

- Ficha: https://www.datos.gov.co/d/5pt5-nxdp
- Identificador Socrata: `5pt5-nxdp`.
- Publicador y atribución declarados: Cámara de Representantes, Bogotá D.C.; el catálogo marca la procedencia como oficial y enlaza https://www.camara.gov.co/representantes/.
- Licencia declarada en los metadatos revisados el 2026-12-07: CC BY-SA 4.0 (`CC_40_BY_SA`). La reutilización exige atribución, enlace a la licencia, indicar cambios y compartir adaptaciones bajo una licencia compatible. La licencia declarada no aprueba privacidad ni calidad.
- Vigencia observada: el título identifica el periodo 2026–2027; la ficha reporta actualización el 2026-11-11 y frecuencia anual. No confirma vigencia más allá de lo que declara el catálogo.
- Esquema y minimización: se consultaron exclusivamente `NOMBRES` (`_`), `PARTIDO O MOVIMIENTO` (`partido_o_movimiento`) y `CIRCUNSCRIPCIÓN` (`apelidos_y_nombre`). El endpoint devolvió los tres campos como texto; 362 filas no tenían vacíos ni tipos inesperados. Los valores muestreados de `apelidos_y_nombre` eran circunscripciones, lo que confirmó la etiqueta pese al identificador técnico engañoso.
- Calidad: las 362 filas eran 181 perfiles distintos repetidos exactamente dos veces; se eliminó una copia de cada perfil mediante deduplicación reproducible del trío nombre/partido/circunscripción. No hubo nombres con afiliación o circunscripción conflictivas. Un valor distinto de partido/movimiento contiene una referencia legal en las dos filas duplicadas; se conserva literalmente y no se reinterpreta como otra afiliación.
- Privacidad: la consulta al endpoint pidió solo los tres campos revisados. No se solicitaron ni descargaron valores de contacto. Oficina, teléfono, correo y extensión no se conservan. La comisión tampoco se incorporó: su campo técnico aparece con la etiqueta de oficina, así que no se consideró seguro consultarlo.
- Atribución y adaptación: `/perfiles` identifica la Cámara y la ficha, enlaza CC BY-SA 4.0 y declara la adaptación y la eliminación de duplicados exactos. La adaptación se comparte bajo CC BY-SA 4.0 o una licencia compatible.
- Reproducción: `npm run data:import-profiles` vuelve a comprobar publicador, licencia declarada, acceso público y los tres pares campo/etiqueta/tipo antes de solicitar solo las columnas permitidas. Rechaza respuestas con campos extra, filas incompletas, valores conflictivos o más de 1.000 filas; no lee `.env`, no usa Neon y no hace solicitudes desde las páginas públicas.
- Estado: perfiles minimizados aprobados e importados estáticamente el 2026-12-07. La publicación conserva 181 perfiles y registra el tamaño del lote y cuántos duplicados exactos se retiraron. La aprobación no se extiende a la comisión ni a columnas de contacto.

#### Candidato adicional: asistencia de Representantes a sesiones plenarias

- Ficha: https://www.datos.gov.co/d/48i3-vuny
- Identificador Socrata: `48i3-vuny`.
- Entidad/atribución: Cámara de Representantes, Bogotá D.C. Procedencia oficial marcada por el catálogo.
- Licencia declarada: CC BY-SA 4.0. La reutilización comercial requiere atribución, enlace a licencia e indicación de cambios; no se concluye aprobación de privacidad por la licencia.
- Formato: tabla JSON/Socrata con una fila por representante y una columna por sesión. Las columnas incluyen nombre, partido, departamento y estados variables por fecha.
- Acceso probado: el endpoint `https://www.datos.gov.co/resource/48i3-vuny.json` respondió JSON anónimamente a una consulta limitada. No se descargó ni publicó el conjunto completo.
- Calidad: el esquema cambia por columnas y una fecha aparece repetida con identificadores similares. Falta fijar el esquema de sesión normalizado y revisar duplicados.
- Privacidad: los valores incluyen excusas médicas, incapacidad y fuerza mayor. Estas razones no deben publicarse sin una revisión explícita. El normalizador local convierte estados a categorías generales (`asistio`, `no_asistio`, `excusa`, `no_reportado`) y descarta el texto original, pero no decide por sí solo que la ingestión sea aprobada.
- Estado: ingestión estática minimizada aprobada el 2026-12-02. Se descargaron 181 representantes públicos y se generaron 1.440 registros por sesiones disponibles, omitiendo una fila sin departamento. El archivo publicado contiene nombre público, partido, departamento, fecha y categorías generales; no contiene texto médico, resoluciones, incapacidades ni excusas detalladas.
- Atribución y adaptación: `/asistencia` identifica a la Cámara de Representantes como fuente, enlaza el conjunto de Datos.gov.co y la licencia CC BY-SA 4.0, declara que la publicación es una adaptación minimizada e indica que debe compartirse bajo CC BY-SA 4.0 o una licencia compatible.
- Comando: `npm run data:import-attendance` exige el manifiesto aprobado y comprueba licencia, publicador y acceso público antes de descargar filas. Rechaza respuestas que superen 32 MiB y lotes de más de 5.000 filas de origen y sustituye `data/published-attendance.mjs` después de validar el lote, incluida la unicidad de las URLs de detalle por nombre normalizado y fecha. El manifiesto conserva las decisiones y la fecha de revisión. No lee `.env`, no requiere Neon y no hace llamadas desde la web pública.
- Consulta: `/asistencia` permite filtrar por nombre, partido, departamento, estado y fecha; `/asistencia/[representative]/[date]` muestra el detalle estático del registro. No consulta la API por visita.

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
- Entrada: solo HTTPS desde `www.datos.gov.co`, con revisión declarada de fuente, derechos de reutilización y privacidad; fragmento máximo 1.600 caracteres. La herramienta no demuestra que esas revisiones sean correctas. Hay un candidato con licencia declarada, pero no hay fragmentos aprobados; no procesar direcciones, coordenadas ni datos de personas sin completar la revisión de privacidad y calidad.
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

- Proveedor principal: Neon PostgreSQL. El endpoint de lectura de asistencia está implementado como función dinámica opcional; las páginas estáticas no se conectan durante el build.
- Documentación: https://neon.com/docs/connect/connect-from-any-app
- Precios y límites: https://neon.com/pricing
- Verificación: documentación consultada el 2026-11-30; la página de precios indica última actualización 2026-11-04. Los límites y precios pueden cambiar; verificar antes de crear el proyecto.
- Plan Free publicado al verificar: $0/mes, permanente y sin tarjeta de crédito; 100 CU-hours por proyecto, 1 GB de almacenamiento Postgres por proyecto (20 GB por cuenta), 5 GB de transferencia pública por proyecto, scale-to-zero tras 5 minutos y hasta 10 branches por proyecto.
- Pago: la página publica Launch pay-as-you-go; entre sus cargos indica $0.106/CU-hour y $0.35/GB-month de almacenamiento. El uso del plan de pago requiere autorización explícita y no está configurado.
- Limitaciones: las cuotas del plan Free son límites reales para prototipos y pueden cambiar; verificar la página oficial antes de crear el proyecto y durante el uso. Una app serverless puede agotar CU-hours/transferencia o sufrir pausas por scale-to-zero.
- Obtener conexión: Neon Console → **Connect**; seleccionar branch, compute, database y role. La consola muestra la cadena de conexión. Neon ofrece pooled por defecto; se recomienda la conexión pooled para más concurrencia serverless. Usar cadena directa solo si el driver/operación lo requiere.
- Esquema: aplica manualmente `db/migrations/0001_attendance_records.sql` desde Neon SQL Editor. Crea de forma aditiva la tabla `public.attendance_records` y su índice; no ejecuta migraciones automáticamente.
- Carga opcional: `npm run db:seed-attendance` inserta los registros ya minimizados de `data/published-attendance.mjs`; los conflictos se omiten, no se actualizan ni eliminan filas.
- Consulta: `GET /api/asistencia` devuelve hasta 50 registros (máximo 100 por `?limit=`). Si falta `DATABASE_URL`, responde `503` con `database_not_configured`; un fallo de consulta responde `503` con `database_unavailable`, sin incluir detalles de conexión.
- Variables: solo se requiere `DATABASE_URL`. Configúrala localmente en `.env.local` o como secreto del entorno de ejecución; no se necesita para build ni para las páginas estáticas.
- Estado: integración implementada; no se ejecuta migración ni carga automáticamente. Validar conexión y aplicar los pasos manuales antes de habilitar un despliegue conectado.

## Reglas para futuras incorporaciones

1. Registrar fuente primaria y URL exacta.
2. Registrar entidad responsable y fecha.
3. Revisar licencia o términos específicos.
4. Después de aprobar su obtención y tratamiento, conservar el archivo original o método reproducible de descarga; `npm run data:fingerprint -- --input <snapshot-local>` puede registrar SHA-256 y tamaño en bytes sin imprimir las filas.
5. Registrar transformaciones y validaciones.
6. Marcar incertidumbre o calidad desconocida.
7. No presentar preconteos como resultados jurídicamente válidos.

La huella solo identifica el contenido exacto del archivo local; no demuestra que provenga de una URL o entidad, que los derechos estén aprobados, ni que sus filas sean correctas o privadas. No usar el comando sobre archivos de entorno o credenciales. El comando no descarga ni importa el snapshot y no cambia el estado del manifiesto.

El validador de manifiestos acepta opcionalmente metadatos técnicos `snapshot.algorithm=sha256`, `snapshot.digest`, `snapshot.byteLength` y `snapshot.observedAt`. Comprueba el formato, un digest hexadecimal de 64 caracteres, un tamaño positivo de hasta 32 MiB y una fecha válida. Esto permite registrar una versión local sin aprobar procedencia, derechos, calidad, privacidad o ingestión.

Para confirmar que un archivo local sigue siendo exactamente la versión registrada, `npm run data:verify-snapshot -- --input <snapshot-local> --manifest <manifiesto.json>` compara por streaming el SHA-256 y el tamaño. Rechaza metadatos ausentes, archivos `.env`, cambios de bytes y archivos demasiado grandes. No demuestra procedencia ni revisión humana y no cambia el estado de ingestión.

## Incertidumbres

- El candidato `mv2e-prx5` tiene licencia declarada, pero no está aprobado para importación hasta verificar calidad de coordenadas y privacidad.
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
| Primera fuente de datos | Candidato `mv2e-prx5` identificado | Licencia declarada y endpoint anónimo comprobado; privacidad/calidad e ingestión siguen pendientes |
| Base de datos Neon | `DATABASE_URL` | Opcional para el endpoint dinámico; no requerida por las páginas estáticas ni por el build |
| Posible API Socrata | Ninguna | El endpoint legado probado respondió sin token; no obtener token salvo que la integración posterior lo requiera |
| Herramienta local de borradores Gemini (opcional) | `GEMINI_API_KEY`, `GEMINI_BILLING_MODE=free` | Solo para uso editorial manual; verificar proyecto sin facturación y revisar privacidad. No requeridas por la web |
| Nombres `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA` indicados por el usuario | Ninguna consumida | El código no los lee; el servicio de destino no está verificado. No configurar |
