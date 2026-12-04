# Flujos de Power Automate

Entorno: UNIAJC (default), cuenta de Aulas Virtuales. Los tres flujos usan el disparador
**"Cuando se recibe una solicitud HTTP"** con *¿Quién puede desencadenar? = Cualquiera*: la URL firmada
es la credencial, por eso solo vive en `.env.local` / variables de entorno del servidor (nunca en el navegador).

Datos: `OneDrive (aulasvirtuales) /UVIFormularios/RegistrosUVIForm.xlsx`

| Hoja | Tabla | Columnas |
|---|---|---|
| Registros | `tblRegistros` | idRegistro, fechaHora, franja, sede, rol, documento, nombre, correo, programa, facultad, origenDatos, formulario, modalidad, servicio, resuelto, detalle, calificacion, respuestasJson |
| Cierres | `tblCierres` | fechaHora, franja, modalidad, integrante, sala, salonesVisitados, personasAtendidas |

Smart Campus (sin autenticación): `POST https://smartcampus.uniajc.edu.co/rse_estudiantesaulasvirtuales-2.0-SNAPSHOT-DEV/api/v1/aulas-virtuales/{estudiantes|profesores}/consultar`
con `{ "documento": "...", "peunid": 1393 }`. Si no existe responde `200` con `"valor": null`.

## 1. UVI - Validar Documento → `PA_VALIDAR_URL`

- Recibe: `{ "rol": "estudiante|docente|administrativo|egresado", "documento": "1004506344" }`
- Consulta Smart Campus (profesores si `rol = docente`, si no estudiantes).
- Responde **solo** `{ "encontrado": true|false }`.

## 2. UVI - Registrar Atencion → `PA_REGISTRAR_URL`

- Recibe: `{ fechaHora, franja, rol, documento, sede, formulario, respuestas: {...}, calificacion: 1-5|null, datosBasicos: {nombre, correo}|null }`
- Vuelve a consultar Smart Campus para completar nombre, correo, programa y facultad (si falla o tarda > 8 s, guarda igual con `origenDatos = manual`).
- Agrega la fila a `tblRegistros` y responde `{ "ok": true, "idRegistro": "UVI-XXXXXXXX" }`.

## 3. UVI - Cerrar Turno → `PA_CIERRE_URL`

- Recibe: `{ fechaHora, franja, modalidad: "presencial|uvilive", integrante, sala, salonesVisitados, personasAtendidas }`
- Agrega la fila a `tblCierres` y responde `{ "ok": true }`.

## Privacidad

- Las acciones con datos personales (consulta a Smart Campus y escritura en Excel) tienen **entradas y salidas seguras**: el historial de ejecuciones no guarda documento, nombre ni correo.
- La consulta a Smart Campus no tiene reintentos y su tiempo de espera es 8 s para no superar el límite de 10 s de la app.
- Ninguna respuesta devuelve datos personales al servidor ni al navegador.
