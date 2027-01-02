# dsh-emergency-plan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Alerta regulatoria P0 (2026-05-01)**: Las cláusulas de planes de emergencia con sustancias químicas peligrosas deben alinearse con la *Ley de Seguridad de Productos Químicos Peligrosos de la RPC* (Orden Presidencial n.º 64), vigente desde el 1 de mayo de 2026; el reglamento anterior quedó derogado.

## Descripción general

`dsh-emergency-plan` es un complemento sin conexión y de solo lectura de DeepSeek Harness (DSH) para responsables de seguridad y redactores de planes de emergencia. Lee el árbol de secciones, encabezados, páginas y texto (JSON, YAML, Markdown o esquema de texto plano) y aplica 9 reglas basadas en datos (`EP-001`–`EP-009`) según **GB/T 29639-2020** para verificar los elementos obligatorios en planes integrales, especiales y de respuesta in situ con localización por página o línea.

![Tarjeta de herramienta dsh-emergency-plan](docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png)

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-emergency-plan
```

### 2. Ejecutar la verificación rápida sin conexión

Compila el paquete y ejecuta el ejemplo incluido (`samples/quickstart/input/EP-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Resumen esperado: `emergency_plan: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 5`).

![Captura de ejecución rápida](docs/assets/quickstart.png)

### 3. Invocar en una sesión de DSH

En el chat de DeepSeek Harness, escribe:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## Capacidades principales

- **Comprobación por tipo según GB/T 29639-2020**: Evalúa planes especiales (`EP-001`, 7.1–7.4), integrales (`EP-002`, 6.1–6.5, los 5 elementos vigentes que sustituyen la lista derogada de 8 elementos de 2013) y de respuesta in situ (`EP-003`, 8.1–8.4), señalando también encabezados sin contenido.
- **Coincidencia en tres fases y localización página/línea**: Elimina prefijos numéricos, compara alias por normalización, contención y distancia de edición, y recurre a `line` cuando falta `page`.
- **Paquete de reglas basado en datos**: Listas de elementos, alias y umbrales viven en `rules/emergency-plan.yaml` con validación al cargar.
- **Comprobaciones opcionales de anexos y versión**: `EP-009` (8 anexos) y `EP-008` (`versionPatterns`) permanecen en `skipped[]` hasta habilitarse explícitamente.

## Cómo funciona

![Diagrama de flujo de dsh-emergency-plan](docs/assets/dsh-emergency-plan-flow-v5-light.svg)

1. Carga en modo solo lectura el árbol de secciones (JSON/YAML) o esquema Markdown/texto desde `file` o `material`.
2. Selecciona la lista de elementos según `planType`, empareja encabezados y verifica cuerpos no vacíos.
3. Ejecuta controles transversales (`EP-004`–`EP-009`) separando `issues[]` y `skipped[]`.
4. Devuelve un informe `markdown`, `reportJson` y `summary` con advertencias de análisis.

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `emergency_plan` | `R0` (solo lectura) | Lee un plan de emergencia local y comprueba la integridad de elementos GB/T 29639-2020 por página/línea |

Consulta [docs/configuration.md](docs/configuration.md) para parámetros y detalle de las 9 reglas.

## Configuración

Resumen de las opciones principales:

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del complemento |
| `disabledRules` | `string[]` | `[]` | IDs de reglas desactivadas (registradas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista blanca de IDs de reglas; vacío ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo de `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo cooperativo en milisegundos |

Consulta [docs/configuration.md](docs/configuration.md) para opciones a nivel de regla.

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Nunca modifica archivos fuente, no escribe en disco, no accede a la red ni llama a modelos externos.
- **Solo discrepancias informativas**: GB/T 29639-2020 es una norma voluntaria, por lo que los elementos faltantes emiten `warn`; no juzga adecuación técnica ni cumplimiento legal.
- **Números de página auxiliares**: `EP-005` y `EP-006` se limitan a `info` y recurren a números de línea si faltan páginas.
- **Normas de redacción vs. evaluación**: Verifica redacción según **GB/T 29639-2020**; la guía de evaluación fue renumerada a **YJ/T 9011-2019** (antes AQ/T 9011-2019).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatible con modo PTC predeterminado en `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)

## Extensiones y uso avanzado

- **Añadir alias locales**: Copia `rules/emergency-plan.yaml`, amplía `elements[].aliases` y apúntalo con `rulesFile`.
- **Activar auditoría de anexos y versión**: Configura `requireAttachments: true` en `EP-009` y `versionPatterns` en `EP-008`.
- **Desinstalar**: Ejecuta `dsh plugin --profile <name> remove dsh-emergency-plan`.

## Preguntas frecuentes

**1. ¿Por qué `EP-002` comprueba 5 elementos de primer nivel en lugar de los antiguos 8?**
La lista de 8 elementos pertenecía a la derogada GB/T 29639—2013. La vigente **GB/T 29639-2020** (capítulo 6) establece 5 elementos principales (6.1–6.5).

**2. ¿Por qué `EP-008` y `EP-009` aparecen en `skipped` por defecto?**
Suele enviarse solo el cuerpo del plan sin anexos y cada organización usa su formato de versión; permanecen en `skipped[]` hasta configurarse.

**3. ¿Puedo verificar un plan en Markdown sin números de página?**
Sí. El analizador construye el árbol por encabezados y usa números de línea como alternativa.

## Ecosistema e interoperabilidad

Pertenece a la familia de complementos DSH de PerryLink y se integra con `dsh-drill-script-check`, `dsh-hidden-risk-map` y `dsh-rulefile-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

Licenciado bajo [Apache-2.0](LICENSE).
