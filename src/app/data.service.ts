import { Injectable, inject } from '@angular/core';
import { Firestore, collection, collectionData, addDoc, doc, updateDoc, deleteDoc, query, orderBy, where, runTransaction } from '@angular/fire/firestore';
import { Auth, signInWithEmailAndPassword, signOut, User, onAuthStateChanged } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { Equipo, Consumible, LoteConsumible, Movimiento, ConsumoMovimiento } from './models';

@Injectable({providedIn:'root'})
export class DataService {
  private db = inject(Firestore);
  private auth = inject(Auth);
  user: User | null = null;
  constructor() { onAuthStateChanged(this.auth, u => this.user = u); }

  login(email:string,password:string) { return signInWithEmailAndPassword(this.auth,email,password); }
  logout() { return signOut(this.auth); }
  equipos(): Observable<Equipo[]> { return collectionData(query(collection(this.db,'equipos'),orderBy('codigo')), {idField:'id'}) as Observable<Equipo[]>; }
  consumibles(): Observable<Consumible[]> { return collectionData(query(collection(this.db,'consumibles'),orderBy('nombre')), {idField:'id'}) as Observable<Consumible[]>; }
  lotes(): Observable<LoteConsumible[]> { return collectionData(query(collection(this.db,'lotes_consumibles'),orderBy('fechaIngreso','desc')), {idField:'id'}) as Observable<LoteConsumible[]>; }
  movimientos(): Observable<Movimiento[]> { return collectionData(query(collection(this.db,'movimientos'),orderBy('fecha','desc')), {idField:'id'}) as Observable<Movimiento[]>; }
  consumos(): Observable<ConsumoMovimiento[]> { return collectionData(query(collection(this.db,'movimientos_consumibles'),orderBy('fecha','desc')), {idField:'id'}) as Observable<ConsumoMovimiento[]>; }

  addEquipo(e:Equipo) { return addDoc(collection(this.db,'equipos'),e); }
  updateEquipo(id:string,e:Partial<Equipo>) { return updateDoc(doc(this.db,'equipos',id),e); }
  deleteEquipo(id:string) { return deleteDoc(doc(this.db,'equipos',id)); }
  addConsumible(c:Consumible) { return addDoc(collection(this.db,'consumibles'),c); }
  updateConsumible(id:string,c:Partial<Consumible>) { return updateDoc(doc(this.db,'consumibles',id),c); }

  async registrarMovimiento(m:Movimiento) {
    const ref = doc(collection(this.db,'movimientos'));
    await runTransaction(this.db, async tx => {
      for (const id of m.equipoIds) {
        const er = doc(this.db,'equipos',id);
        const snap = await tx.get(er);
        if (!snap.exists()) throw new Error('Uno de los equipos seleccionados ya no existe.');
        const data = snap.data() as Equipo;
        let patch: Partial<Equipo> = {};
        if (m.tipo === 'Asignación') patch = {situacion:'Asignado',area:m.areaDestino,areaPrestamo:''};
        if (m.tipo === 'Préstamo') patch = {situacion:'Prestado',areaPrestamo:m.areaDestino,fechaPrestamo:m.fecha,fechaDevolucionPrevista:m.fechaDevolucionPrevista};
        if (m.tipo === 'Devolución') patch = {situacion:'Bodega',area:'Bodega',areaPrestamo:'',fechaDevolucionPrevista:''};
        if (m.tipo === 'Traslado a bodega') patch = {situacion:'Bodega',area:'Bodega',areaPrestamo:''};
        if (m.tipo === 'Baja') patch = {situacion:'Baja',area:'Baja',areaPrestamo:''};
        if (m.tipo === 'Salida') patch = {situacion:'Bodega'};
        if (Object.keys(patch).length) tx.update(er,patch as Record<string,unknown>);
      }
      tx.set(ref,m as unknown as Record<string,unknown>);
    });
    return ref.id;
  }

  async registrarEntradaConsumible(c:Consumible, cantidad:number, fecha:string, referencia:string) {
    const lotRef = doc(collection(this.db,'lotes_consumibles'));
    const conRef = doc(this.db,'consumibles',c.id!);
    await runTransaction(this.db, async tx => {
      const snap = await tx.get(conRef);
      if (!snap.exists()) throw new Error('Consumible no encontrado.');
      const actual = snap.data()['existencia'] as number || 0;
      tx.update(conRef,{existencia:actual+cantidad});
      tx.set(lotRef,{consumibleId:c.id,consumibleNombre:c.nombre,cantidadInicial:cantidad,cantidadDisponible:cantidad,unidad:c.unidad,fechaIngreso:fecha,ubicacion:c.ubicacion,referencia});
      const movRef = doc(collection(this.db,'movimientos_consumibles'));
      tx.set(movRef,{consumibleId:c.id,consumibleNombre:c.nombre,fecha,area:'Bodega',cantidad,unidad:c.unidad,tipo:'Entrada',loteId:lotRef.id,observacion:referencia});
    });
  }
  async entregarConsumible(c:Consumible, lote:LoteConsumible, cantidad:number, area:string, fecha:string, observacion:string) {
    const conRef=doc(this.db,'consumibles',c.id!); const lotRef=doc(this.db,'lotes_consumibles',lote.id!);
    const movRef=doc(collection(this.db,'movimientos_consumibles'));
    await runTransaction(this.db,async tx=>{
      const [cs,ls]=await Promise.all([tx.get(conRef),tx.get(lotRef)]);
      if(!cs.exists()||!ls.exists()) throw new Error('Consumible o lote no encontrado.');
      const exist=Number(cs.data()['existencia']||0), disp=Number(ls.data()['cantidadDisponible']||0);
      if(cantidad<=0||cantidad>disp||cantidad>exist) throw new Error('La cantidad supera la existencia disponible del lote.');
      tx.update(conRef,{existencia:exist-cantidad});
      tx.update(lotRef,{cantidadDisponible:disp-cantidad});
      tx.set(movRef,{consumibleId:c.id,consumibleNombre:c.nombre,fecha,area,cantidad,unidad:c.unidad,tipo:'Entrega',loteId:lote.id,observacion});
    });
  }
}