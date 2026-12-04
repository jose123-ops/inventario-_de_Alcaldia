import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AlertController,
  ToastController,
  IonApp,
  IonContent,
  IonItem,
  IonInput,
  IonButton,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonCheckbox, IonIcon } from '@ionic/angular/standalone';
import { Observable } from 'rxjs';
import { DataService } from './data.service';
import {
  AREAS,
  Equipo,
  Consumible,
  LoteConsumible,
  Movimiento,
  EstadoEquipo,
  SituacionEquipo
} from './models';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-root',
  standalone: true,
imports: [IonIcon, 
  CommonModule,
  FormsModule,
  DatePipe,
  IonApp,
  IonContent,
  IonItem,
  IonInput,
  IonButton,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonCheckbox
],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  private data = inject(DataService);
  private alerts = inject(AlertController);
  private toast = inject(ToastController);

  areas = AREAS;
  section = 'dashboard';
  menuOpen = false;

  equipos$!: Observable<Equipo[]>;
  consumibles$!: Observable<Consumible[]>;
  lotes$!: Observable<LoteConsumible[]>;
  movimientos$!: Observable<Movimiento[]>;
  consumos$!: Observable<any[]>;

  equipos: Equipo[] = [];
  consumibles: Consumible[] = [];
  lotes: LoteConsumible[] = [];
  movimientos: Movimiento[] = [];

  logged = false;
  email = '';
  password = '';
  search = '';
  year = new Date().getFullYear();

  equipoForm: Equipo = this.emptyEquipo();
  consumibleForm: Consumible = this.emptyConsumible();
  movimientoForm: Movimiento = this.emptyMovimiento();

  selectedEquipoIds: string[] = [];

  editingEquipoId = '';
  editingConsumibleId = '';

  entradaCantidad = 1;
  entradaFecha = this.today();
  entradaReferencia = '';

  entregaConsumibleId = '';
  entregaLoteId = '';
  entregaCantidad = 1;
  entregaArea = 'Informática';
  entregaObservacion = '';
  entregaFecha = this.today();

  estados: EstadoEquipo[] = [
    'Nuevo',
    'Usado',
    'Bueno',
    'Mal estado'
  ];

  situaciones: SituacionEquipo[] = [
    'Bodega',
    'Asignado',
    'Prestado',
    'Baja'
  ];

  tipos = [
    'Ingreso',
    'Asignación',
    'Préstamo',
    'Devolución',
    'Salida',
    'Traslado',
    'Traslado a bodega',
    'Baja'
  ];

  // No ejecutar consultas antes de autenticar al usuario.
  ngOnInit(): void {
    // La carga se realiza después del inicio de sesión.
  }

  /**
   * Carga la información de Firestore.
   * Este método solamente se ejecuta después de iniciar sesión.
   */
  private cargarDatos(): void {
    this.equipos$ = this.data.equipos();
    this.consumibles$ = this.data.consumibles();
    this.lotes$ = this.data.lotes();
    this.movimientos$ = this.data.movimientos();
    this.consumos$ = this.data.consumos();

    this.equipos$.subscribe({
      next: x => this.equipos = x,
      error: e => console.error('Error cargando equipos:', e)
    });

    this.consumibles$.subscribe({
      next: x => this.consumibles = x,
      error: e => console.error('Error cargando consumibles:', e)
    });

    this.lotes$.subscribe({
      next: x => this.lotes = x,
      error: e => console.error('Error cargando lotes:', e)
    });

    this.movimientos$.subscribe({
      next: x => this.movimientos = x,
      error: e => console.error('Error cargando movimientos:', e)
    });
  }

  today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  emptyEquipo(): Equipo {
    return {
      codigo: '',
      descripcion: '',
      marca: '',
      modelo: '',
      serie: '',
      color: '',
      anio: new Date().getFullYear(),
      estado: 'Nuevo',
      area: 'Bodega',
      observacion: '',
      situacion: 'Bodega',
      fechaRegistro: this.today()
    };
  }

  emptyConsumible(): Consumible {
    return {
      nombre: '',
      categoria: 'Tóner',
      marca: '',
      modeloCompatible: '',
      unidad: 'ml',
      existencia: 0,
      minimo: 0,
      ubicacion: 'Bodega',
      observacion: ''
    };
  }

  emptyMovimiento(): Movimiento {
    return {
      numero: '',
      tipo: 'Asignación',
      fecha: this.today(),
      anio: new Date().getFullYear(),
      equipoIds: [],
      equiposDetalle: [],
      areaOrigen: 'Bodega',
      areaDestino: 'Informática',
      responsableEntrega: '',
      responsableRecibe: '',
      fechaDevolucionPrevista: '',
      fechaDevolucionReal: '',
      observacion: '',
      documentoTipo: 'Acta de entrega'
    };
  }

  get prestados(): Equipo[] {
    return this.equipos.filter(e => e.situacion === 'Prestado');
  }

  get bodega(): Equipo[] {
    return this.equipos.filter(e => e.situacion === 'Bodega');
  }

  get asignados(): Equipo[] {
    return this.equipos.filter(e => e.situacion === 'Asignado');
  }

  get filteredEquipos(): Equipo[] {
    const s = this.search.toLowerCase();

    return this.equipos.filter(e =>
      [
        e.codigo,
        e.descripcion,
        e.marca,
        e.serie,
        e.area,
        e.estado
      ].join(' ').toLowerCase().includes(s)
    );
  }

  get filteredConsumibles(): Consumible[] {
    const s = this.search.toLowerCase();

    return this.consumibles.filter(c =>
      [
        c.nombre,
        c.categoria,
        c.marca,
        c.modeloCompatible
      ].join(' ').toLowerCase().includes(s)
    );
  }

  get movimientosAnio(): Movimiento[] {
    return this.movimientos.filter(
      m => m.anio === Number(this.year)
    );
  }

  get equiposMalEstadoBodega(): number {
    return this.bodega.filter(
      e => e.estado === 'Mal estado'
    ).length;
  }

  get prestamosDelAnio(): number {
    return this.movimientosAnio.filter(
      m => m.tipo === 'Préstamo'
    ).length;
  }

  get asignacionesDelAnio(): number {
    return this.movimientosAnio.filter(
      m => m.tipo === 'Asignación'
    ).length;
  }

  get salidasBajasDelAnio(): number {
    return this.movimientosAnio.filter(
      m => m.tipo === 'Salida' || m.tipo === 'Baja'
    ).length;
  }

  cantidadEstado(estado: EstadoEquipo): number {
    return this.equipos.filter(
      e => e.estado === estado
    ).length;
  }

  porcentajeEstado(estado: EstadoEquipo): number {
    if (!this.equipos.length) {
      return 0;
    }

    return (
      this.cantidadEstado(estado) /
      this.equipos.length
    ) * 100;
  }

  obtenerPrestamo(equipo: Equipo): Movimiento | undefined {
    if (!equipo.id) {
      return undefined;
    }

    return [...this.movimientos]
      .reverse()
      .find(m =>
        m.tipo === 'Préstamo' &&
        m.equipoIds.includes(equipo.id!)
      );
  }

  go(section: string): void {
    this.section = section;
    this.search = '';
    this.closeMenu();
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  async notify(message: string): Promise<void> {
    const t = await this.toast.create({
      message,
      duration: 2600,
      position: 'bottom'
    });

    await t.present();
  }

  // Inicio de sesión
  async login(): Promise<void> {
    try {
      console.log('Intentando iniciar sesión...');

      await this.data.login(this.email, this.password);

      console.log('Autenticación completada correctamente');

      // Primero se cargan los datos después de autenticar.
      this.cargarDatos();

      this.logged = true;
      this.password = '';

    } catch (e: any) {
      console.error('Error al iniciar sesión:', e);

      this.logged = false;

      await this.notify(
        e.message || 'No se pudo iniciar sesión'
      );
    }
  }

  // Cerrar sesión
  async logout(): Promise<void> {
    try {
      await this.data.logout();

      this.logged = false;

      this.equipos = [];
      this.consumibles = [];
      this.lotes = [];
      this.movimientos = [];

      this.search = '';
      this.password = '';

      this.section = 'dashboard';
      this.closeMenu();

    } catch (e: any) {
      console.error('Error al cerrar sesión:', e);
      await this.notify(e.message || 'No se pudo cerrar sesión');
    }
  }

  async saveEquipo(): Promise<void> {
    if (
      !this.equipoForm.codigo ||
      !this.equipoForm.descripcion
    ) {
      await this.notify(
        'Código y descripción son obligatorios'
      );
      return;
    }

    try {
      if (this.editingEquipoId) {
        await this.data.updateEquipo(
          this.editingEquipoId,
          this.equipoForm
        );
      } else {
        await this.data.addEquipo({
          ...this.equipoForm,
          fechaRegistro: this.today()
        });
      }

      this.equipoForm = this.emptyEquipo();
      this.editingEquipoId = '';

      await this.notify('Equipo guardado correctamente');
    } catch (e: any) {
      await this.notify(e.message);
    }
  }

  editEquipo(e: Equipo): void {
    this.equipoForm = { ...e };
    this.editingEquipoId = e.id || '';
    this.section = 'equipo-form';
  }

  async deleteEquipo(e: Equipo): Promise<void> {
    const a = await this.alerts.create({
      header: 'Eliminar equipo',
      message: `¿Eliminar ${e.codigo} - ${e.descripcion}?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            if (e.id) {
              this.data.deleteEquipo(e.id);
            }
          }
        }
      ]
    });

    await a.present();
  }

  async saveConsumible(): Promise<void> {
    if (!this.consumibleForm.nombre) {
      await this.notify('El nombre es obligatorio');
      return;
    }

    try {
      if (this.editingConsumibleId) {
        await this.data.updateConsumible(
          this.editingConsumibleId,
          this.consumibleForm
        );
      } else {
        await this.data.addConsumible({
          ...this.consumibleForm,
          existencia: 0
        });
      }

      this.consumibleForm = this.emptyConsumible();
      this.editingConsumibleId = '';

      await this.notify('Consumible guardado');
    } catch (e: any) {
      await this.notify(e.message);
    }
  }

  editConsumible(c: Consumible): void {
    this.consumibleForm = { ...c };
    this.editingConsumibleId = c.id || '';
    this.section = 'consumible-form';
  }

  async entrada(c: Consumible): Promise<void> {
    const a = await this.alerts.create({
      header: 'Registrar entrada a bodega',
      message: `Agregar existencia a ${c.nombre}`,
      inputs: [
        {
          name: 'cantidad',
          type: 'number',
          placeholder: 'Cantidad'
        },
        {
          name: 'fecha',
          type: 'date',
          value: this.today()
        },
        {
          name: 'referencia',
          type: 'text',
          placeholder: 'Factura / observación'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Guardar',
          handler: (v) => {
            const n = Number(v.cantidad);

            if (n > 0) {
              this.data.registrarEntradaConsumible(
                c,
                n,
                v.fecha || this.today(),
                v.referencia || ''
              );
            } else {
              this.notify('Ingresa una cantidad válida');
            }

            return true;
          }
        }
      ]
    });

    await a.present();
  }

  async entregar(c: Consumible): Promise<void> {
    const lotes = this.lotes.filter(
      l => l.consumibleId === c.id &&
      l.cantidadDisponible > 0
    );

    if (!lotes.length) {
      await this.notify(
        'No hay lotes con existencia disponible'
      );
      return;
    }

    const a = await this.alerts.create({
      header: `Entregar ${c.nombre}`,
      inputs: [
        {
          name: 'lote',
          type: 'text',
          placeholder:
            `Lote disponible: ${lotes.map(l =>
              `${l.id?.slice(0, 6)} (${l.cantidadDisponible} ${l.unidad})`
            ).join(', ')}`
        },
        {
          name: 'cantidad',
          type: 'number',
          placeholder: 'Cantidad a entregar'
        },
        {
          name: 'area',
          type: 'text',
          placeholder: 'Área que recibe'
        },
        {
          name: 'fecha',
          type: 'date',
          value: this.today()
        },
        {
          name: 'observacion',
          type: 'text',
          placeholder: 'Observación'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Registrar',
          handler: (v) => {
            const identificador = String(v.lote || '').trim();

            const lote = lotes.find(l =>
              l.id === identificador ||
              (!!identificador && !!l.id?.startsWith(identificador))
            );

            if (!lote) {
              this.notify(
                'Indica el identificador del lote mostrado'
              );
              return false;
            }

            const cantidad = Number(v.cantidad);

            if (
              !Number.isFinite(cantidad) ||
              cantidad <= 0 ||
              cantidad > lote.cantidadDisponible
            ) {
              this.notify(
                'La cantidad debe ser mayor que cero y no superar la existencia disponible'
              );
              return false;
            }

            this.data.entregarConsumible(
              c,
              lote,
              cantidad,
              v.area || 'Informática',
              v.fecha || this.today(),
              v.observacion || ''
            )
              .then(() => this.notify('Entrega registrada'))
              .catch(e => this.notify(e.message));

            return true;
          }
        }
      ]
    });

    await a.present();
  }

  toggleEquipo(id: string, checked: boolean): void {
    this.selectedEquipoIds = checked
      ? [...this.selectedEquipoIds, id]
      : this.selectedEquipoIds.filter(x => x !== id);
  }

  async saveMovimiento(): Promise<void> {
    if (!this.selectedEquipoIds.length) {
      await this.notify('Selecciona al menos un equipo');
      return;
    }

    if (
      ['Préstamo', 'Asignación', 'Traslado'].includes(
        this.movimientoForm.tipo
      ) &&
      !this.movimientoForm.areaDestino
    ) {
      await this.notify('Selecciona el área destino');
      return;
    }

    const chosen = this.equipos.filter(
      e => this.selectedEquipoIds.includes(e.id || '')
    );

    const m: Movimiento = {
      ...this.movimientoForm,
      numero: `MOV-${Date.now()}`,
      anio: Number(this.movimientoForm.fecha.slice(0, 4)),
      equipoIds: this.selectedEquipoIds,
      equiposDetalle: chosen.map(
        e => `${e.codigo} - ${e.descripcion} (${e.serie})`
      ),
      areaOrigen: this.movimientoForm.tipo === 'Traslado'
        ? this.movimientoForm.areaOrigen
        : chosen[0]?.area || 'Bodega',
      documentoTipo:
        this.movimientoForm.tipo === 'Préstamo'
          ? 'Acta de préstamo'
          : this.movimientoForm.tipo === 'Asignación'
            ? 'Acta de entrega'
            : this.movimientoForm.tipo === 'Traslado'
              ? 'Acta de traslado'
              : 'Carta de salida'
    };

    try {
      await this.data.registrarMovimiento(m);

      this.selectedEquipoIds = [];
      this.movimientoForm = this.emptyMovimiento();

      await this.notify(
        'Movimiento registrado y estado de inventario actualizado'
      );

      this.generarDocumento(m);
    } catch (e: any) {
      await this.notify(e.message);
    }
  }

  generarDocumento(m: Movimiento): void {
    const pdf = new jsPDF();

    pdf.setFontSize(15);
    pdf.text(
      'ALCALDÍA MUNICIPAL DE DIRIAMBA',
      105,
      18,
      { align: 'center' }
    );

    pdf.setFontSize(12);
    pdf.text(
      m.documentoTipo.toUpperCase(),
      105,
      28,
      { align: 'center' }
    );

    pdf.setFontSize(10);
    pdf.text(`Número: ${m.numero}`, 14, 42);
    pdf.text(`Fecha: ${m.fecha}`, 14, 49);
    pdf.text(`Área origen: ${m.areaOrigen}`, 14, 56);
    pdf.text(`Área destino: ${m.areaDestino}`, 14, 63);

    pdf.text(
      `Entrega: ${m.responsableEntrega || '________________________'}`,
      14,
      73
    );

    pdf.text(
      `Recibe: ${m.responsableRecibe || '________________________'}`,
      14,
      80
    );

    autoTable(pdf, {
      startY: 88,
      head: [['No.', 'Equipo / descripción']],
      body: m.equiposDetalle.map(
        (x, i) => [i + 1, x]
      ),
      styles: {
        fontSize: 9
      }
    });

    const y = (pdf as any).lastAutoTable?.finalY || 110;

    pdf.text(
      `Observaciones: ${m.observacion || 'Ninguna'}`,
      14,
      y + 12
    );

    if (m.tipo === 'Préstamo') {
      pdf.text(
        `Fecha prevista de devolución: ${m.fechaDevolucionPrevista || 'Por definir'}`,
        14,
        y + 20
      );
    }

    pdf.text('____________________________', 35, y + 48);
    pdf.text('Entrega', 55, y + 54);

    pdf.text('____________________________', 125, y + 48);
    pdf.text('Recibe', 148, y + 54);

    pdf.save(`${m.numero}.pdf`);
  }

  descargarMovimiento(m: Movimiento): void {
    this.generarDocumento(m);
  }

  exportarInventario(): void {
    const pdf = new jsPDF('landscape');

    pdf.text(
      'INVENTARIO DE EQUIPOS - ALCALDÍA DE DIRIAMBA',
      14,
      15
    );

    autoTable(pdf, {
      startY: 22,
      head: [[
        'Código',
        'Descripción',
        'Marca',
        'Modelo',
        'Serie',
        'Año',
        'Estado',
        'Situación',
        'Área'
      ]],
      body: this.equipos.map(e => [
        e.codigo,
        e.descripcion,
        e.marca,
        e.modelo,
        e.serie,
        e.anio,
        e.estado,
        e.situacion,
        e.area
      ])
    });

    pdf.save('inventario-equipos.pdf');
  }

  async registrarDevolucion(
    m: Movimiento
  ): Promise<void> {
    const a = await this.alerts.create({
      header: 'Confirmar devolución',
      message: `Registrar devolución del préstamo ${m.numero}?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Confirmar',
          handler: () => {
            const mov: Movimiento = {
              ...m,
              tipo: 'Devolución',
              fecha: this.today(),
              anio: Number(this.today().slice(0, 4)),
              fechaDevolucionReal: this.today(),
              documentoTipo: 'Acta de devolución'
            };

            this.data.registrarMovimiento(mov)
              .then(() => this.notify('Devolución registrada'))
              .catch(e => this.notify(e.message));
          }
        }
      ]
    });

    await a.present();
  }

  abrirTraslado(e: Equipo): void {
    if (!e.id) {
      void this.notify('No se pudo identificar el equipo.');
      return;
    }

    if (e.situacion === 'Prestado') {
      void this.notify(
        'Primero debes registrar la devolución del equipo.'
      );
      return;
    }

    if (e.situacion === 'Baja') {
      void this.notify(
        'No se puede trasladar un equipo dado de baja.'
      );
      return;
    }

    const areaOrigen = e.area || 'Bodega';

    this.movimientoForm = {
      ...this.emptyMovimiento(),
      tipo: 'Traslado',
      fecha: this.today(),
      areaOrigen,
      areaDestino: '',
      responsableEntrega: '',
      responsableRecibe: '',
      observacion: '',
      documentoTipo: 'Acta de traslado'
    };

    // Selecciona automáticamente únicamente el equipo elegido.
    this.selectedEquipoIds = [e.id];
    this.search = '';
    this.section = 'movimientos';
    this.closeMenu();
  }
}
