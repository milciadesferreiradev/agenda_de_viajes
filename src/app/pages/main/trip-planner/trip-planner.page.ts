// src/app/pages/main/trip-planner/trip-planner.page.ts
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertController, ToastController, LoadingController } from '@ionic/angular';

// Servicios importados
import { TripService } from '../../../services/trip.service';
import { FirebaseService } from '../../../services/firebase.service';
import { Trip } from '../../../models/trip.models';

@Component({
  selector: 'app-trip-planner',
  templateUrl: './trip-planner.page.html',
  styleUrls: ['./trip-planner.page.scss'],
  standalone: false,
})
export class TripPlannerPage implements OnInit {

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);
  private loadingCtrl = inject(LoadingController);
  
  // Servicios inyectados
  private tripService = inject(TripService);
  private firebaseService = inject(FirebaseService);

  tripForm: FormGroup;
  
  // Estado de carga
  isLoading = false;
  
  // Estado de edición
  isEditMode = false; // Indica si estamos editando un viaje existente
  editingTripId = ''; // ID del viaje que se está editando

  // Array de destinos populares para mostrar en los chips de sugerencias del HTML
  popularDestinations = [
    { name: 'París', icon: 'location-outline' },
    { name: 'Tokyo', icon: 'location-outline' },
    { name: 'Nueva York', icon: 'location-outline' },
    { name: 'Londres', icon: 'location-outline' },
    { name: 'Barcelona', icon: 'location-outline' },
    { name: 'Roma', icon: 'location-outline' },
    { name: 'Cancún', icon: 'location-outline' },
    { name: 'Bali', icon: 'location-outline' }
  ];

  constructor() {
    // Inicializar formulario reactivo con validaciones para cada campo del HTML
    this.tripForm = this.fb.group({
      destination: ['', [Validators.required, Validators.minLength(2)]],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      budget: ['', [Validators.required, Validators.min(1)]],
      travelers: ['', Validators.required],
      tripType: ['', Validators.required]
    });
  }

  /**
   * 🚀 LIFECYCLE: Inicialización del componente
   * Se ejecuta cuando la página se carga por primera vez
   * Ahora también carga datos de edición si vienen en queryParams
   */
  ngOnInit() {
    console.log('Trip Planner initialized');
    this.loadEditDataIfExists();
  }

  /**
   * 🎯 CHIPS: Selección de destino popular
   * Se ejecuta cuando el usuario hace click en cualquier chip de destino
   * Ubicación en HTML: Chips de "Destinos Populares" (París, Tokyo, etc.)
   */
  selectDestination(destination: any) {
    // Llenar automáticamente el campo destino del formulario
    this.tripForm.patchValue({
      destination: destination.name
    });
    // Mostrar confirmación de selección
    this.presentToast(`Destino seleccionado: ${destination.name}`, 'primary');
  }

  /**
   * 🔄 BOTÓN: "Crear Nuevo Viaje"
   * Resetea completamente el formulario y limpia todos los estados
   * Ubicación en HTML: Botón azul "Crear Nuevo Viaje" en la parte superior
   */
  startNewTrip() {
    // MÉTODO 1: Reseteo total del formulario
    this.tripForm.reset();
    
    // MÉTODO 2: Forzar reconstrucción completa del formulario
    this.tripForm = this.fb.group({
      destination: ['', [Validators.required, Validators.minLength(2)]],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      budget: ['', [Validators.required, Validators.min(1)]],
      travelers: ['', Validators.required],
      tripType: ['', Validators.required]
    });
    
    // MÉTODO 3: Asegurar estados pristine
    this.tripForm.markAsPristine();
    this.tripForm.markAsUntouched();
    
    // Resetear estados de edición
    this.isEditMode = false;
    this.editingTripId = '';
    
    // Resetear estado de carga
    this.isLoading = false;
    
    // Mostrar confirmación al usuario
    this.presentToast('Nuevo viaje iniciado - Formulario completamente limpio', 'success');
    
    // Log para verificar limpieza completa
    console.log('🧹 Formulario reconstruido - Valores:', this.tripForm.value);
  }

  // ================== MÉTODOS FIREBASE ==================

  /**
   * ✈️ BOTÓN PRINCIPAL: "Planificar Viaje" 
   * Valida el formulario y CREA NUEVO o ACTUALIZA viaje existente en Firebase
   * Ubicación en HTML: Botón verde "Planificar Viaje" principal
   */
  async planTrip() {
    if (this.tripForm.valid) {
      const loading = await this.presentLoading(
        this.isEditMode ? 'Actualizando viaje...' : 'Creando viaje...'
      );
      
      try {
        const formData = this.tripForm.value;
        
        // Validar que las fechas sean lógicas
        if (!this.validateDates(formData.startDate, formData.endDate)) {
          await loading.dismiss();
          this.presentToast('La fecha de regreso debe ser posterior a la fecha de salida', 'danger');
          return;
        }

        // Verificar que el usuario esté autenticado
        const auth = this.firebaseService.getAuth();
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
          await loading.dismiss();
          this.presentToast('Error: Usuario no autenticado', 'danger');
          return;
        }

        if (this.isEditMode && this.editingTripId) {
          // ✏️ MODO EDICIÓN - Actualizar viaje existente
          const updateData: Partial<Trip> = {
            destination: formData.destination,
            startDate: formData.startDate,
            endDate: formData.endDate,
            budget: parseFloat(formData.budget),
            travelers: formData.travelers,
            tripType: formData.tripType
          };

          // Actualizar en Firebase
          await this.tripService.updateTrip(this.editingTripId, updateData);
          await loading.dismiss();
          
          // Limpiar formulario
          this.startNewTrip();
          
          // Mensaje de éxito para edición
          this.presentToast(`🎉 ¡Viaje a ${formData.destination} actualizado exitosamente!`, 'success');
          
        } else {
          // ➕ MODO CREACIÓN - Crear nuevo viaje
          const tripData: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'> = {
            destination: formData.destination,
            startDate: formData.startDate,
            endDate: formData.endDate,
            budget: parseFloat(formData.budget),
            travelers: formData.travelers,
            tripType: formData.tripType,
            visited: false,
            activities: [],
            userId: currentUser.uid
          };

          // Guardar en Firebase
          await this.tripService.addTrip(tripData);
          await loading.dismiss();
          
          // Limpiar formulario
          this.startNewTrip();
          
          // Mensaje de éxito para creación
          this.presentToast(`🎉 ¡Viaje a ${formData.destination} creado exitosamente!`, 'success');
        }

      } catch (error) {
        await loading.dismiss();
        console.error('Error al procesar viaje:', error);
        this.presentToast('Error al procesar el viaje. Intenta nuevamente.', 'danger');
      }
    } else {
      // Si el formulario no es válido, mostrar errores
      this.presentToast('Por favor completa todos los campos', 'danger');
      this.markFormGroupTouched();
    }
  }

  /**
   * ➕ BOTÓN SECUNDARIO: "Guardar como Nuevo Viaje" (solo en modo edición)
   * Crea un nuevo viaje con los datos actuales del formulario sin modificar el original
   * Ubicación en HTML: Botón outline verde debajo del botón principal en modo edición
   */
  async saveAsNewTrip() {
    if (this.tripForm.valid) {
      const loading = await this.presentLoading('Creando nuevo viaje...');
      
      try {
        const formData = this.tripForm.value;
        
        // Validar que las fechas sean lógicas
        if (!this.validateDates(formData.startDate, formData.endDate)) {
          await loading.dismiss();
          this.presentToast('La fecha de regreso debe ser posterior a la fecha de salida', 'danger');
          return;
        }

        // Verificar que el usuario esté autenticado
        const auth = this.firebaseService.getAuth();
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
          await loading.dismiss();
          this.presentToast('Error: Usuario no autenticado', 'danger');
          return;
        }

        // Crear NUEVO viaje con los datos actuales del formulario
        const tripData: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'> = {
          destination: formData.destination,
          startDate: formData.startDate,
          endDate: formData.endDate,
          budget: parseFloat(formData.budget),
          travelers: formData.travelers,
          tripType: formData.tripType,
          visited: false,
          activities: [],
          userId: currentUser.uid
        };

        // Guardar como NUEVO viaje en Firebase
        await this.tripService.addTrip(tripData);
        await loading.dismiss();
        
        // Salir del modo edición y limpiar formulario
        this.isEditMode = false;
        this.editingTripId = '';
        this.startNewTrip();
        
        // Mensaje de éxito específico
        this.presentToast(`🎉 ¡Nuevo viaje a ${formData.destination} creado exitosamente!`, 'success');

      } catch (error) {
        await loading.dismiss();
        console.error('Error al crear nuevo viaje:', error);
        this.presentToast('Error al crear el nuevo viaje. Intenta nuevamente.', 'danger');
      }
    } else {
      this.presentToast('Por favor completa todos los campos', 'danger');
      this.markFormGroupTouched();
    }
  }

  // ================== MÉTODOS AUXILIARES ==================

  /**
   * 📅 VALIDACIÓN: Fechas lógicas
   * Verifica que la fecha de inicio sea hoy o futura y que la fecha fin sea posterior al inicio
   */
  private validateDates(startDate: string, endDate: string): boolean {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return start >= today && end > start;
  }

  /**
   * 📂 CARGA: Datos de edición desde my-trips
   * Verifica si hay datos de edición en la URL y precarga el formulario
   */
  private loadEditDataIfExists() {
    // Verificar si hay datos de edición en los queryParams
    this.route.queryParams.subscribe(params => {
      if (params['editId'] && params['from'] === 'my-trips') {
        console.log('📝 Cargando datos para edición:', params);
        
        // Marcar como modo edición
        this.isEditMode = true;
        this.editingTripId = params['editId'];
        
        // Pre-llenar el formulario con los datos del viaje a editar
        this.tripForm.patchValue({
          destination: params['destination'] || '',
          startDate: params['startDate'] || '',
          endDate: params['endDate'] || '',
          budget: params['budget'] || '',
          travelers: params['travelers'] || '',
          tripType: params['tripType'] || ''
        });
        
        // Mostrar confirmación de carga
        this.presentToast(`Editando viaje a ${params['destination']}`, 'primary');
        console.log('✅ Datos de edición cargados exitosamente');
      } else {
        // Modo creación normal
        this.isEditMode = false;
        this.editingTripId = '';
      }
    });
  }

  /**
   * ⚠️ VALIDACIÓN VISUAL: Marcar campos como tocados
   * Activa la visualización de errores en todos los campos del formulario
   */
  private markFormGroupTouched() {
    Object.keys(this.tripForm.controls).forEach(key => {
      this.tripForm.get(key)?.markAsTouched();
    });
  }

  // ================== UI HELPERS ==================

  /**
   * ⏳ LOADING: Mostrar spinner de carga
   * Crea y muestra un indicador de carga con mensaje personalizado
   */
  private async presentLoading(message: string) {
    const loading = await this.loadingCtrl.create({
      message,
      spinner: 'circular'
    });
    await loading.present();
    return loading;
  }

  /**
   * 💬 TOAST: Mensajes emergentes
   * Muestra notificaciones temporales en la parte inferior de la pantalla
   * Colores: success (verde), danger (rojo), warning (amarillo), primary (azul)
   */
  private async presentToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }

  // ================== GETTERS PARA VALIDACIÓN EN HTML ==================

  /**
   * 🎯 GETTER: Error del campo destino
   * Usado en HTML para mostrar mensajes de error debajo del input de destino
   */
  get destinationError() {
    const control = this.tripForm.get('destination');
    return control?.touched && control?.errors;
  }

  /**
   * 📅 GETTER: Error del campo fecha inicio
   * Usado en HTML para mostrar mensajes de error debajo del input de fecha de salida
   */
  get startDateError() {
    const control = this.tripForm.get('startDate');
    return control?.touched && control?.errors;
  }

  /**
   * 📅 GETTER: Error del campo fecha fin
   * Usado en HTML para mostrar mensajes de error debajo del input de fecha de regreso
   */
  get endDateError() {
    const control = this.tripForm.get('endDate');
    return control?.touched && control?.errors;
  }

  /**
   * 💰 GETTER: Error del campo presupuesto
   * Usado en HTML para mostrar mensajes de error debajo del input de presupuesto
   */
  get budgetError() {
    const control = this.tripForm.get('budget');
    return control?.touched && control?.errors;
  }
}