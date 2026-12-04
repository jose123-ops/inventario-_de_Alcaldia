export type EstadoEquipo = 'Nuevo' | 'Usado' | 'Bueno' | 'Mal estado';
export type SituacionEquipo = 'Bodega' | 'Asignado' | 'Prestado' | 'Baja';
export type TipoMovimiento =
  | 'Ingreso'
  | 'Asignación'
  | 'Préstamo'
  | 'Devolución'
  | 'Salida'
  | 'Traslado'
  | 'Traslado a bodega'
  | 'Baja';

export interface Equipo {
  id?: string; no?: number; codigo: string; descripcion: string; marca: string; modelo: string;
  serie: string; color: string; anio: number; estado: EstadoEquipo; area: string;
  observacion: string; situacion: SituacionEquipo; fechaRegistro: string;
  areaPrestamo?: string; fechaPrestamo?: string; fechaDevolucionPrevista?: string;
}
export interface Consumible {
  id?: string; nombre: string; categoria: string; marca: string; modeloCompatible: string;
  unidad: string; existencia: number; minimo: number; ubicacion: string; observacion: string;
}
export interface LoteConsumible {
  id?: string; consumibleId: string; consumibleNombre: string; cantidadInicial: number;
  cantidadDisponible: number; unidad: string; fechaIngreso: string; ubicacion: string; referencia: string;
}
export interface Movimiento {
  id?: string; numero: string; tipo: TipoMovimiento; fecha: string; anio: number;
  equipoIds: string[]; equiposDetalle: string[]; areaOrigen: string; areaDestino: string;
  responsableEntrega: string; responsableRecibe: string; fechaDevolucionPrevista: string;
  fechaDevolucionReal: string; observacion: string; documentoTipo: string;
}
export interface ConsumoMovimiento {
  id?: string; consumibleId: string; consumibleNombre: string; fecha: string; area: string;
  cantidad: number; unidad: string; tipo: 'Entrada' | 'Entrega' | 'Ajuste';
  loteId: string; observacion: string;
}
export const AREAS = [
  'Informática','Transporte','Economía creativa','Gestión y Riesgo','Asesoría legal','Mercado',
  'Despacho vice alcalde','Despacho Alcalde','Catastro','Urbanismo','UMAS','Medio Ambiente',
  'Secretaría del consejo','Dirección Financiera','Presupuesto','Contabilidad','Tesorería',
  'RRHH','Servicios Municipales','Registro Civil','Adquisiciones','Recaudación',
  'Inversiones Públicas','Planificación','Bodega'
];
export const ROLES = [
  {rol:'Gerente', area:'TODAS'}, {rol:'Jefe_Bodega', area:'TODAS'}, {rol:'Auxiliar_Bodega', area:'TODAS'},
  {rol:'Resp_Informatica', area:'Informática'}, {rol:'Resp_Trasporte', area:'Transporte'},
  {rol:'Resp_Economia_Creativa', area:'Economía creativa'}, {rol:'Resp_UMGIR', area:'Gestión y Riesgo'},
  {rol:'Resp_Asesoria_Legal', area:'Asesoría legal'}, {rol:'Resp_Mercado', area:'Mercado'},
  {rol:'Vice_Alcalde', area:'Despacho vice alcalde'}, {rol:'Alcalde', area:'Despacho Alcalde'},
  {rol:'Resp_catastro', area:'Catastro'}, {rol:'Resp_Urbanismo', area:'Urbanismo'},
  {rol:'Resp_UMAS', area:'UMAS'}, {rol:'Resp_Medio_Ambiente', area:'Medio Ambiente'},
  {rol:'Secretaria_Consejo', area:'Secretaría del consejo'}, {rol:'Resp_Finanza', area:'Dirección Financiera'},
  {rol:'Resp_Presupuesto', area:'Presupuesto'}, {rol:'Resp_Contabilidad', area:'Contabilidad'},
  {rol:'Resp_Tesoreria', area:'Tesorería'}, {rol:'Resp_RRHH', area:'RRHH'},
  {rol:'Resp_Servicios_Municipales', area:'Servicios Municipales'}, {rol:'Resp_Registro_Civil', area:'Registro Civil'},
  {rol:'Resp_Adquisiciones', area:'Adquisiciones'}, {rol:'Resp_Recaudacion', area:'Recaudación'},
  {rol:'Resp_Proyecto', area:'Inversiones Públicas'}, {rol:'Resp_Planificacion', area:'Planificación'}
];
