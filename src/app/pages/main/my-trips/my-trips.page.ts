// src/app/pages/main/my-trip/my-trip.page.ts
import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ActionSheetController, AlertController, ToastController, LoadingController } from '@ionic/angular';

// Importar servicios y modelos
import { TripService } from '../../../services/trip.service';
import { FirebaseService } from '../../../services/firebase.service';
import { Trip } from '../../../models/trip.models';

// Interfaz para los tabs
interface Tab {
  id: string;
  label: string;
  icon: string;
  count: number;
  badgeColor: string;
}

@Component({
  selector: 'app-my-trips',
  templateUrl: './my-trips.page.html',
  styleUrls: ['./my-trips.page.scss'],
  standalone: false
})
export class MyTripsPage implements OnInit {

  // ===== INYECCIÓN DE DEPENDENCIAS =====
  private router = inject(Router);
  private actionSheetCtrl = inject(ActionSheetController);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);
  private loadingCtrl = inject(LoadingController);
  
  // Servicios de Firebase
  private tripService = inject(TripService);
  private firebaseService = inject(FirebaseService);

  // ===== PROPIEDADES PRINCIPALES =====
  selectedTab: string = 'active'; // Tab actual seleccionado
  isLoading: boolean = true; // Estado de carga

  // ===== CONFIGURACIÓN DE TABS (SOLO ACTIVOS Y COMPLETADOS) =====
  tabs: Tab[] = [
    {
      id: 'active',
      label: 'Activos',
      icon: 'airplane-outline',
      count: 0,
      badgeColor: 'primary'
    },
    {
      id: 'completed',
      label: 'Completados',
      icon: 'checkmark-circle-outline',
      count: 0,
      badgeColor: 'success'
    }
  ];

  // ===== ARRAYS DE VIAJES DESDE FIREBASE =====
  allTrips: Trip[] = []; // Todos los viajes cargados desde Firebase
  activeTrips: Trip[] = []; // Viajes no visitados (visited: false)
  completedTrips: Trip[] = []; // Viajes completados (visited: true)

  constructor() {}

  /**
   * 🚀 LIFECYCLE: Inicialización del componente
   * Se ejecuta cuando la página se carga por primera vez
   */
  ngOnInit() {
    console.log('🚀 Inicializando My-Trip page');
    this.loadTripsFromFirebase();
  }

  /**
   * 🔄 LIFECYCLE: Cada vez que se entra a la página
   * Recarga los viajes desde Firebase para mostrar datos actualizados
   */
  ionViewWillEnter() {
    console.log('🔄 Recargando viajes al entrar a la página');
    this.loadTripsFromFirebase();
  }

  // ===== MÉTODOS DE CARGA DE DATOS DESDE FIREBASE =====
  
  /**
   * 📥 FIREBASE: Carga todos los viajes del usuario desde Firebase
   * Obtiene viajes del usuario actual y los categoriza en activos/completados
   */
  async loadTripsFromFirebase() {
    console.log('📥 Cargando viajes desde Firebase...');
    this.isLoading = true;

    try {
      // 🔐 Verificar que el usuario esté autenticado
      const auth = this.firebaseService.getAuth();
      const currentUser = auth.currentUser;
      
      if (!currentUser) {
        console.error('❌ Usuario no autenticado');
        this.presentToast('Error: Usuario no autenticado', 'danger');
        this.isLoading = false;
        return;
      }

      // 📋 Obtener todos los viajes del usuario desde Firebase
      const trips = await this.tripService.getTrips();
      console.log(`📊 Viajes obtenidos de Firebase: ${trips.length}`, trips);
      
      // 🔍 Filtrar solo los viajes del usuario actual
      this.allTrips = trips.filter(trip => trip.userId === currentUser.uid);
      console.log(`👤 Viajes del usuario actual: ${this.allTrips.length}`);

      // 📊 Procesar y categorizar los viajes
      this.categorizeTrips();
      this.updateTabCounts();
      
      this.isLoading = false;
      console.log('✅ Viajes cargados exitosamente');

    } catch (error) {
      console.error('❌ Error al cargar viajes:', error);
      this.presentToast('Error al cargar viajes', 'danger');
      this.isLoading = false;
    }
  }

  /**
   * 🏷️ CATEGORIZACIÓN: Separa viajes en activos y completados
   * Solo considera viajes con datos básicos completos (destino + fechas)
   */
  categorizeTrips() {
    console.log('🏷️ Categorizando viajes...');
    
    // Separar viajes según su estado (solo activos y completados)
    this.activeTrips = [];
    this.completedTrips = [];

    this.allTrips.forEach(trip => {
      // Solo considerar viajes que tengan datos básicos completos
      const hasBasicData = trip.destination && trip.startDate && trip.endDate;
      
      if (hasBasicData) {
        if (trip.visited) {
          this.completedTrips.push(trip);
        } else {
          this.activeTrips.push(trip);
        }
      }
      // Los viajes incompletos se ignoran (no se muestran)
    });

    // 🔄 Ordenar arrays por fechas
    this.activeTrips.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    this.completedTrips.sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime());

    console.log(`📊 Viajes categorizados: ${this.activeTrips.length} activos, ${this.completedTrips.length} completados`);
  }

  /**
   * 🔢 TABS: Actualiza los contadores de viajes en cada tab
   * Muestra el número de viajes en los badges de los tabs
   */
  updateTabCounts() {
    this.tabs[0].count = this.activeTrips.length;      // Activos
    this.tabs[1].count = this.completedTrips.length;   // Completados  
    console.log('🔢 Contadores de tabs actualizados');
  }

  // ===== MÉTODOS DE NAVEGACIÓN =====
  
  /**
   * 📑 TABS: Cambia el tab seleccionado
   * Ubicación en HTML: Botones de tabs "Activos" y "Completados"
   */
  selectTab(tabId: string) {
    console.log(`📑 Cambiando a tab: ${tabId}`);
    this.selectedTab = tabId;
  }

  /**
   * ✏️ NAVEGACIÓN: Editar viaje existente con datos precargados
   * Navega al trip-planner con los datos del viaje para edición
   * Ubicación en HTML: Botón de editar en cada tarjeta de viaje
   */
  editTrip(trip: Trip, event?: Event) {
    if (event) event.stopPropagation(); // Evitar propagación del click
    
    console.log(`✏️ Editando viaje: ${trip.destination}`, trip.id);
    
    // Navegar al planificador con parámetros para precargar datos
    this.router.navigate(['/main/trip-planner'], {
      queryParams: { 
        editId: trip.id,
        destination: trip.destination,
        startDate: trip.startDate,
        endDate: trip.endDate,
        budget: trip.budget,
        travelers: trip.travelers,
        tripType: trip.tripType,
        from: 'my-trips'
      }
    });
  }

  // ===== MÉTODOS DE ACCIONES CON FIREBASE =====

  /**
   * 🔄 DUPLICAR: Crear copia de un viaje completado
   * Crea un nuevo viaje con los mismos datos pero sin fechas (como borrador)
   * Ubicación en HTML: Botón duplicar en viajes completados
   */
  async duplicateTrip(trip: Trip, event?: Event) {
    if (event) event.stopPropagation();

    const alert = await this.alertCtrl.create({
      header: 'Duplicar viaje',
      message: `¿Quieres crear una copia de tu viaje a ${trip.destination}?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Duplicar',
          handler: async () => {
            await this.performDuplicateTrip(trip);
          }
        }
      ]
    });

    await alert.present();
  }

  /**
   * 🔄 FIREBASE: Ejecuta la duplicación del viaje en Firebase
   * Crea físicamente el viaje duplicado en la base de datos
   */
  async performDuplicateTrip(originalTrip: Trip) {
    const loading = await this.loadingCtrl.create({
      message: 'Duplicando viaje...',
      spinner: 'circular'
    });
    await loading.present();

    try {
      console.log(`🔄 Duplicando viaje: ${originalTrip.destination}`);
      
      // Obtener usuario actual
      const auth = this.firebaseService.getAuth();
      const currentUser = auth.currentUser;
      
      if (!currentUser) {
        throw new Error('Usuario no autenticado');
      }

      // Crear copia del viaje sin ID y con fechas vacías
      const duplicatedTrip: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'> = {
        destination: originalTrip.destination,
        startDate: '', // Fechas vacías para que sea editable
        endDate: '',
        budget: originalTrip.budget,
        travelers: originalTrip.travelers,
        tripType: originalTrip.tripType,
        visited: false,
        activities: [...(originalTrip.activities || [])], // Copiar actividades
        userId: currentUser.uid,
        notes: originalTrip.notes ? `Copia de: ${originalTrip.notes}` : 'Viaje duplicado'
      };

      // Guardar en Firebase
      await this.tripService.addTrip(duplicatedTrip);
      
      await loading.dismiss();
      
      // Recargar datos
      await this.loadTripsFromFirebase();
      
      this.presentToast('Viaje duplicado exitosamente', 'success');
      console.log('✅ Viaje duplicado exitosamente');

    } catch (error) {
      await loading.dismiss();
      console.error('❌ Error al duplicar viaje:', error);
      this.presentToast('Error al duplicar viaje', 'danger');
    }
  }

  /**
   * ✅ COMPLETAR: Marcar viaje como completado en Firebase
   * Cambia el estado del viaje a visitado=true
   * Ubicación en HTML: Menú de opciones en viajes activos
   */
  async markAsCompleted(trip: Trip) {
    const loading = await this.loadingCtrl.create({
      message: 'Marcando como completado...',
      spinner: 'circular'
    });
    await loading.present();

    try {
      console.log(`✅ Marcando viaje como completado: ${trip.destination}`);
      
      if (!trip.id) {
        throw new Error('ID de viaje no encontrado');
      }

      // Actualizar en Firebase
      await this.tripService.markTripAsVisited(trip.id);
      
      await loading.dismiss();
      
      // Recargar datos y cambiar a tab completados
      await this.loadTripsFromFirebase();
      this.selectedTab = 'completed';
      
      this.presentToast(`¡Viaje a ${trip.destination} marcado como completado!`, 'success');
      console.log('✅ Viaje marcado como completado exitosamente');

    } catch (error) {
      await loading.dismiss();
      console.error('❌ Error al marcar viaje como completado:', error);
      this.presentToast('Error al actualizar viaje', 'danger');
    }
  }

  /**
   * 🗑️ ELIMINAR: Confirmar eliminación del viaje
   * Muestra confirmación antes de eliminar permanentemente
   * Ubicación en HTML: Menú de opciones en todos los viajes
   */
  async deleteTrip(trip: Trip) {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar viaje',
      message: `¿Estás seguro de que quieres eliminar tu viaje a ${trip.destination}?`,
      subHeader: 'Esta acción no se puede deshacer',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          handler: async () => {
            await this.performDeleteTrip(trip);
          }
        }
      ]
    });

    await alert.present();
  }

  /**
   * 🗑️ FIREBASE: Ejecuta la eliminación del viaje en Firebase
   * Elimina físicamente el viaje de la base de datos
   */
  async performDeleteTrip(trip: Trip) {
    const loading = await this.loadingCtrl.create({
      message: 'Eliminando viaje...',
      spinner: 'circular'
    });
    await loading.present();

    try {
      console.log(`🗑️ Eliminando viaje: ${trip.destination} (ID: ${trip.id})`);
      
      if (!trip.id) {
        throw new Error('ID de viaje no encontrado');
      }

      // Eliminar de Firebase
      await this.tripService.deleteTrip(trip.id);
      
      await loading.dismiss();
      
      // Recargar datos
      await this.loadTripsFromFirebase();
      
      this.presentToast('Viaje eliminado', 'success');
      console.log('✅ Viaje eliminado exitosamente');

    } catch (error) {
      await loading.dismiss();
      console.error('❌ Error al eliminar viaje:', error);
      this.presentToast('Error al eliminar viaje', 'danger');
    }
  }

  // ===== MENÚ DE OPCIONES =====

  /**
   * ⚙️ MENÚ: Mostrar opciones disponibles para cada viaje
   * Muestra acciones según el estado del viaje (activo vs completado)
   * Ubicación en HTML: Botón de menú (⋮) en cada tarjeta de viaje
   */
  async showTripOptions(trip: Trip, event?: Event) {
    if (event) event.stopPropagation();

    const buttons: any[] = [
      {
        text: 'Editar',
        icon: 'create-outline',
        handler: () => this.editTrip(trip)
      }
    ];

    // 📋 Opciones específicas según el estado del viaje
    if (trip.visited) {
      // Viaje completado - opción de duplicar
      buttons.push({
        text: 'Duplicar',
        icon: 'copy-outline',
        handler: () => this.duplicateTrip(trip)
      });
    } else if (!trip.visited && trip.startDate && trip.endDate) {
      // Viaje activo - opción de marcar como completado
      buttons.push({
        text: 'Marcar como completado',
        icon: 'checkmark-outline',
        handler: () => this.markAsCompleted(trip)
      });
    }

    // 🗑️ Opción de eliminar siempre disponible
    buttons.push({
      text: 'Eliminar',
      icon: 'trash-outline',
      handler: () => this.deleteTrip(trip)
    });

    const actionSheet = await this.actionSheetCtrl.create({
      header: trip.destination || 'Opciones del viaje',
      buttons
    });

    await actionSheet.present();
  }

  // ===== MÉTODOS DE UTILIDADES Y FORMATO =====

  /**
   * 📅 FORMATO: Obtener días hasta un viaje
   * Calcula cuántos días faltan para que inicie el viaje
   */
  getDaysUntilTrip(trip: Trip): number {
    if (!trip.startDate) return -1;
    
    const today = new Date();
    const tripDate = new Date(trip.startDate);
    const timeDiff = tripDate.getTime() - today.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }

  /**
   * 📅 FORMATO: Mostrar rango de fechas legible
   * Convierte fechas de formato ISO a formato amigable
   */
  formatDateRange(startDate: string, endDate: string): string {
    if (!startDate || !endDate) return 'Fechas por definir';
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const options: Intl.DateTimeFormatOptions = { 
      day: 'numeric', 
      month: 'short' 
    };
    
    const startFormatted = start.toLocaleDateString('es-ES', options);
    const endFormatted = end.toLocaleDateString('es-ES', options);
    
    return `${startFormatted} - ${endFormatted}`;
  }

  /**
   * 📅 FORMATO: Mostrar cuándo se completó un viaje
   * Convierte fecha de finalización a texto relativo (hace X días)
   */
  formatCompletionDate(endDate: string): string {
    const date = new Date(endDate);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Hoy';
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 30) return `Hace ${diffDays} días`;
    if (diffDays < 365) return `Hace ${Math.floor(diffDays / 30)} meses`;
    return `Hace ${Math.floor(diffDays / 365)} años`;
  }

  /**
   * ⏱️ FORMATO: Calcular duración entre dos fechas
   * Calcula el número de días de duración del viaje
   */
  calculateDuration(startDate: string, endDate: string): number {
    if (!startDate || !endDate) return 0;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = end.getTime() - start.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * 🏷️ FORMATO: Convertir tipo de viaje a texto legible
   * Convierte códigos de tipo de viaje a etiquetas amigables
   */
  getTripTypeLabel(tripType: string): string {
    const types: { [key: string]: string } = {
      'leisure': 'Placer',
      'business': 'Negocios',
      'adventure': 'Aventura',
      'romantic': 'Romántico',
      'family': 'Familiar'
    };
    return types[tripType] || tripType;
  }

  /**
   * 🔍 OPTIMIZACIÓN: Track function para *ngFor
   * Mejora el rendimiento de las listas en el HTML
   */
  trackByTripId(index: number, trip: Trip): string {
    return trip.id || index.toString();
  }

  /**
   * 💬 UI: Mostrar mensaje toast
   * Muestra notificaciones temporales en la parte inferior
   */
  private async presentToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      color,
      position: 'bottom'
    });
    await toast.present();
    console.log(`💬 Toast mostrado: ${message} (${color})`);
  }
}