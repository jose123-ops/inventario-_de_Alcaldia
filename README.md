# Inventario Municipal – Alcaldía de Diriamba

Sistema web construido con Angular 20, Ionic 8 y Firebase/Cloud Firestore.

## Requisitos
- Node.js 20.19+ o 22+
- npm
- Proyecto Firebase con Authentication (Correo/contraseña) y Cloud Firestore habilitados.

## 1. Configurar Firebase
Abre `src/environments/environment.ts` y sustituye los valores `COLOCA_AQUI...` por la configuración de tu aplicación web Firebase.

En Firebase Console:
1. Crea un proyecto y registra una aplicación Web.
2. Habilita Authentication > Proveedores > Correo electrónico/contraseña.
3. Crea la base de datos Firestore.
4. Publica las reglas de `firestore.rules`.
5. En Authentication > Users, crea las cuentas de las personas autorizadas.

**Importante:** para la primera prueba, crea un usuario desde Firebase Authentication y usa ese correo y contraseña en el login. No hay contraseñas predeterminadas.

## 2. Instalar y ejecutar
```bash
npm install
npm start
```
Abre `http://localhost:4200`.

## 3. Compilar para publicar
```bash
npm run build
```
La salida se genera en `www/browser`. Configura Firebase Hosting para publicar esa carpeta.

## Módulos incluidos
- Panel con indicadores de equipos, bodega, asignados y préstamos.
- Registro/edición de equipos con Código, Descripción, Marca, Modelo, Serie, Color, Año, Estado, Área y Observación.
- Catálogo de consumibles.
- Entradas de consumibles por lotes.
- Entregas parciales por lote: el saldo no utilizado permanece disponible y puede entregarse después a otra área.
- Movimientos de equipos: asignación, préstamo, devolución, salida, traslado a bodega y baja.
- PDF de acta de préstamo, acta de entrega o carta de salida.
- Historial y consulta anual.
- Listado de equipos prestados y registro de devolución.

## Colecciones Firestore
- `equipos`
- `consumibles`
- `lotes_consumibles`
- `movimientos`
- `movimientos_consumibles`

## Consideraciones antes de usarlo oficialmente
1. El sistema es una base funcional inicial. Revisa los formatos PDF con Gerencia/Administración antes de utilizarlos como documentos oficiales.
2. Ajusta las reglas de Firestore: las reglas incluidas permiten acceso a cualquier usuario autenticado. Para operación real, implementa roles y permisos por área mediante custom claims y validación en backend.
3. Los movimientos se guardan como historial; no elimines documentos de movimientos para preservar trazabilidad.
4. En préstamos, registra fecha prevista y al recibir el equipo registra devolución. Verifica físicamente condición, accesorios y firmas.
5. Para tintas, configura la unidad de medida adecuada (por ejemplo ml). Registra cada botella o recarga como entrada y entrega solo los ml utilizados. El sistema mantiene los remanentes por lote.

## Próximas mejoras recomendadas
- Gestión de usuarios y roles (Gerente, Jefe/Auxiliar de Bodega, responsables de área).
- Plantillas institucionales con logo, membrete, consecutivos oficiales y firmas.
- Fotografías, facturas y archivos adjuntos mediante Firebase Storage.
- Código QR por equipo y actas con firma digital/escaneada.
- Inventario físico y ajustes auditados.
# inventario-_de_Alcaldia
