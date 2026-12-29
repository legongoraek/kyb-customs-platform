# Fuentes SAT utilizadas

La plataforma utiliza una tabla local normalizada llamada `sat_list_entries` para consultar RFCs contra entradas provenientes de fuentes públicas del SAT.

Cada revisión operativa se guarda en `sat_list_checks` con:

- RFC buscado
- Fuente consultada
- Resultado
- URL de referencia
- Evidencia cruda del match
- Fecha/hora de revisión

Este diseño permite que cada consulta sea auditable, trazable y reproducible.

## Fuentes consideradas

### SAT Datos Abiertos - Contribuyentes publicados

URL:

https://www.sat.gob.mx/minisitio/DatosAbiertos/contribuyentes_publicados.html

`POST /api/kyb-cases/sat/import` descarga los CSV enlazados en esa página (direcciones en `sat.import.sources.ts`):

| Fuente | Archivos | `list_type` |
|---|---|---|
| Artículo 69 CFF | Firmes, Exigibles, No localizados, Cancelados, Sentencias | uno por archivo |
| Artículo 69-B CFF | Listado completo | `presuntos`, `definitivos`, `desvirtuados` o `sentencias_favorables` |
| Artículo 69-B Bis CFF | Definitivos | `definitivos` |

- Del artículo 69 solo se importan personas morales (RFC de 12 caracteres). La API solo acepta expedientes de personas morales.
- Una coincidencia crítica (69-B definitivo o 69-B Bis) da `high_risk`. Una coincidencia para revisión suma 40 puntos y da `review_required`; con otra lista u otros factores puede llegar a `high_risk` (60 o más).
- El riesgo usa solo la última revisión SAT; las anteriores quedan como evidencia.
- No se importan condonados, reducciones, sellos digitales sin efectos ni entes públicos omisos.
- Cada importación sustituye la anterior del mismo archivo. Si un archivo falla o llega sin RFC, se conserva lo que había y queda registrado como `failed`.
- La consulta `wwwmat.sat.gob.mx/consultas/11981` ya no existe (404).

### Consulta pública de operaciones presuntamente inexistentes

URL:

https://wwwmat.sat.gob.mx/consultas/76674/consulta-la-relacion-de-contribuyentes-con-operaciones-presuntamente-inexistentes

Uso dentro de la plataforma:

- Artículo 69-B CFF
- Contribuyentes relacionados con presunción de operaciones inexistentes.

### Artículo 69-B y 69-B Bis en portal SAT

URL:

https://www.sat.gob.mx/portal/public/tramites/articulo-69-del-cff

Uso dentro de la plataforma:

- Presuntos
- Definitivos
- Desvirtuados
- Medios de defensa favorables
- Transmisión indebida del derecho a disminuir pérdidas fiscales

### Portal SAT PLD

URL:

https://sppld.sat.gob.mx/pld/interiores/obligaciones.html

Uso dentro de la plataforma:

- Fuente pública justificable para obligaciones y contexto de prevención.

## Nota técnica

Para este MVP, la consulta de riesgo no depende de mocks en memoria.

El servicio consulta `sat_list_entries`, una tabla normalizada que representa entradas provenientes de fuentes públicas SAT. Cada revisión real ejecutada por la plataforma se registra en `sat_list_checks`.

El archivo `seed_sat_list_entries.sql` contiene registros de demostración con estructura auditable para validar el flujo KYB. La importación de los archivos oficiales no los borra.