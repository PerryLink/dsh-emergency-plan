# dsh-emergency-plan

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local de solo lectura sin conexión
<!-- automd:compat -->

> **Alerta regulatoria P0 (2026-05-01)**: Las cláusulas de planes de emergencia de productos químicos peligrosos deben alinearse con la *Ley de Seguridad de Productos Químicos Peligrosos de la RPC* (Orden Presidencial N.º 64), vigente desde el 1 de mayo de 2026; el reglamento anterior queda derogado.

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **4,934** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-emergency-plan); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-emergency-plan` es un complemento verificador sin conexión y de solo lectura para DeepSeek Harness (DSH) dirigido a responsables de seguridad y redactores de planes de emergencia. Lee el árbol de secciones, encabezados, números de página y texto (JSON, YAML, Markdown o esquema de texto plano) y aplica 9 reglas basadas en datos (`EP-001` a `EP-009`) basadas en **GB/T 29639-2020** y las *Medidas para la Administración de Planes de Emergencia de Accidentes de Seguridad en la Producción* para verificar elementos obligatorios en planes integrales, especiales y en sitio con localizadores de página o línea.

![dsh-emergency-plan tool card screenshot](docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png)

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-emergency-plan
```

O instálelo desde el canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-emergency-plan
```

### 2. Ejecutar la verificación rápida sin conexión

Compile el paquete y ejecute el ejemplo incluido (`samples/quickstart/input/EP-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Salida esperada: `emergency_plan: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 5`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de una sesión DSH

Pida a DeepSeek Harness que ejecute `emergency_plan` en su plan:

```text
Run emergency_plan on samples/quickstart/input/EP-001-unsafe.json.
```

## Capacidades principales

- **Verificaciones de elementos GB/T 29639-2020 según tipo**: Evalúa planes especiales (`EP-001`, 7.1–7.4), integrales (`EP-002`, 6.1–6.5, los 5 elementos vigentes) y de respuesta en sitio (`EP-003`, 8.1–8.4), señalando elementos faltantes y encabezados vacíos.
- **Coincidencia en tres etapas y localizadores de página/línea**: Elimina prefijos numéricos, compara alias por normalización, contención y distancia de edición, y ubica hallazgos por `page`, `line` o encabezado.
- **Paquete de reglas basado en datos y control de citas**: Guarda listas, alias y umbrales en `rules/emergency-plan.yaml` con validación en carga.
- **Verificaciones opcionales de anexos y versiones**: Mantiene `EP-009` (`requireAttachments: false`) y `EP-008` (`versionPatterns`) en `skipped[]` hasta habilitarse explícitamente.

## Cómo funciona

![dsh-emergency-plan workflow diagram](docs/assets/dsh-emergency-plan-flow-v5-light.svg)

1. Analiza el plan de emergencia desde `file` o `material` en línea (JSON/YAML, Markdown o texto plano).
2. Selecciona la lista de elementos según `planType`, compara encabezados y verifica cuerpos no vacíos.
3. Ejecuta controles transversales (`EP-004`–`EP-009`), separando `issues[]` y `skipped[]`.
4. Devuelve un informe `markdown` estructurado, `reportJson`, recuentos `summary` y `warnings`.

## Comandos, herramientas e interfaz

El complemento registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `emergency_plan` | `R0` (solo lectura) | Lee un plan de emergencia local y verifica los elementos de GB/T 29639-2020 con localizadores |

Consulte [docs/configuration.md](docs/configuration.md) para parámetros, las 9 reglas y correcciones regulatorias.

## Configuración

Las principales opciones de configuración del complemento se resumen a continuación:

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del complemento |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (incluidas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de reglas; vacía ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo de espera cooperativo en milisegundos |

Consulte [docs/configuration.md](docs/configuration.md) para opciones por regla (`elements`, `minPageRatio`, `versionPatterns`, `requireAttachments`).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Solo lee materiales proporcionados; nunca modifica archivos, escribe en disco, accede a la red ni llama a modelos externos.
- **Solo discrepancias informativas**: GB/T 29639-2020 es una norma nacional voluntaria, por lo que emite `warn` en lugar de `error`.
- **Números de página informativos**: `EP-005` y `EP-006` se limitan a `info` y recurren a líneas si faltan páginas.
- **Normas de redacción frente a evaluación**: Verifica redacción según **GB/T 29639-2020**; la guía de evaluación fue renumerada a **YJ/T 9011-2019** (antes AQ/T 9011-2019).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Normas de referencia**: GB/T 29639-2020 y Orden SAWS N.º 88 (enmendada por Orden MEM N.º 2)

## Extensiones y uso avanzado

- **Añadir alias locales de encabezado**: Copie `rules/emergency-plan.yaml`, amplíe `elements[].aliases` en `EP-001`–`EP-003` y apunte `rulesFile`.
- **Habilitar auditorías de anexos y versiones**: Establezca `requireAttachments: true` en `EP-009` y rellene `versionPatterns` en `EP-008`.
- **Desinstalación**: Ejecute `dsh plugin --profile <name> remove dsh-emergency-plan`.

## Preguntas frecuentes

**1. ¿Por qué `EP-002` verifica 5 elementos en lugar de los antiguos "8 elementos"?**  
La lista de ocho elementos provenía de la norma derogada GB/T 29639—2013. **GB/T 29639-2020** especifica 5 elementos principales (6.1–6.5).

**2. ¿Por qué `EP-008` y `EP-009` están en `skipped` de forma predeterminada?**  
Normalmente se envía solo el cuerpo del plan sin anexos y los formatos de versión varían; ambas reglas esperan configuración explícita.

**3. ¿Puedo verificar un plan en Markdown sin números de página?**  
Sí. El analizador utiliza números de línea como respaldo y `EP-006` emite solo una nota `info`.

## Ecosistema e interoperabilidad

Pertenece a la familia de complementos DSH de PerryLink y se combina con `dsh-drill-script-check`, `dsh-hidden-risk-map` y `dsh-rulefile-check`. Explore los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

### Desarrollo local y verificación

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

### Licencia

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
