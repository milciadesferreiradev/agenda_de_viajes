// src/app/pages/main/trip-detail/trip-detail.page.ts
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionSheetController, ToastController, AlertController } from '@ionic/angular';

// Interfaces
interface Trip {
  id: string;
  destination: string;
  country?: string;
  startDate: string;
  endDate: string;
  duration: number;
  travelers: number;
  budget: string;
  status: 'active' | 'completed' | 'draft' | 'cancelled';
  image: string;
  completionPercentage: number;
  daysUntilTrip?: number;
  rating?: number;
  review?: string;
  placesVisited?: number;
  photosCount?: number;
  isFavorite?: boolean;
  tripType?: string;
}

interface ContentTab {
  id: string;
  label: string;
  icon: string;
}

interface ItineraryDay {
  date: string;
  activities: Activity[];
}

interface Activity {
  time: string;
  title: string;
  description: string;
  location?: string;
  cost?: string;
}

interface Place {
  id: string;
  name: string;
  category: string;
  address: string;
  image: string;
  rating: number;
  reviews: number;
  description: string;
  price?: string;
  duration?: string;
}

interface Accommodation {
  id: string;
  name: string;
  image: string;
  rating: number;
  address: string;
  checkIn: string;
  checkOut: string;
  pricePerNight: string;
  amenities: string[];
}

interface Transportation {
  id: string;
  type: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  company?: string;
  reference?: string;
  cost?: string;
  confirmed: boolean;
}

interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
}

@Component({
  selector: 'app-trip-detail',
  templateUrl: './trip-detail.page.html',
  styleUrls: ['./trip-detail.page.scss'],
  standalone: false
})
export class TripDetailPage implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private actionSheetCtrl = inject(ActionSheetController);
  private toastCtrl = inject(ToastController);
  private alertCtrl = inject(AlertController);

  // ===== PROPIEDADES PRINCIPALES =====
  tripId: string = '';
  trip: Trip | null = null;
  selectedContentTab: string = 'itinerary';

  // ===== CONFIGURACIÓN DE TABS =====
  contentTabs: ContentTab[] = [
    { id: 'itinerary', label: 'Itinerario', icon: 'calendar-outline' },
    { id: 'places', label: 'Lugares', icon: 'location-outline' },
    { id: 'accommodation', label: 'Alojamiento', icon: 'bed-outline' },
    { id: 'transport', label: 'Transporte', icon: 'airplane-outline' },
    { id: 'expenses', label: 'Gastos', icon: 'wallet-outline' }
  ];

  // ===== DATOS DEL VIAJE (MOCK DATA) =====
  itinerary: ItineraryDay[] = [
    {
      date: '2025-07-15',
      activities: [
        {
          time: '09:00',
          title: 'Llegada al aeropuerto',
          description: 'Vuelo desde Madrid con escala en Amsterdam',
          location: 'Aeropuerto Internacional Ngurah Rai',
          cost: '$45'
        },
        {
          time: '14:00',
          title: 'Check-in en hotel',
          description: 'Registro en el hotel y descanso',
          location: 'The Mulia Resort'
        },
        {
          time: '18:00',
          title: 'Cena de bienvenida',
          description: 'Cena tradicional balinesa en el hotel',
          cost: '$35'
        }
      ]
    },
    {
      date: '2025-07-16',
      activities: [
        {
          time: '08:00',
          title: 'Desayuno',
          description: 'Desayuno buffet en el hotel'
        },
        {
          time: '10:00',
          title: 'Tour por Ubud',
          description: 'Visita a los templos y terrazas de arroz',
          location: 'Ubud',
          cost: '$60'
        },
        {
          time: '19:00',
          title: 'Cena en Ubud',
          description: 'Restaurante local con vista a los arrozales',
          cost: '$25'
        }
      ]
    }
  ];

  places: Place[] = [
    {
      id: '1',
      name: 'Templo Tanah Lot',
      category: 'Templo',
      address: 'Tabanan Regency, Bali',
      image: 'https://images.unsplash.com/photo-1555400113-1a8e5fc0e7c5?w=400',
      rating: 4.5,
      reviews: 1200,
      description: 'Templo hindú sobre una formación rocosa en el mar',
      price: '$15',
      duration: '2-3 horas'
    },
    {
      id: '2',
      name: 'Terrazas de Jatiluwih',
      category: 'Naturaleza',
      address: 'Jatiluwih, Penebel, Tabanan',
      image: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400',
      rating: 4.7,
      reviews: 850,
      description: 'Hermosas terrazas de arroz patrimonio de la UNESCO',
      price: '$10',
      duration: '1-2 horas'
    }
  ];

  accommodation: Accommodation[] = [
    {
      id: '1',
      name: 'The Mulia Resort',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400',
      rating: 4.8,
      address: 'Nusa Dua, Bali',
      checkIn: '2025-07-15',
      checkOut: '2025-07-20',
      pricePerNight: '$280',
      amenities: ['Piscina', 'Spa', 'WiFi gratis', 'Desayuno incluido', 'Gym', 'Playa privada']
    }
  ];

  transportation: Transportation[] = [
    {
      id: '1',
      type: 'Vuelo',
      from: 'Madrid (MAD)',
      to: 'Bali (DPS)',
      departureTime: '15 Jul, 10:30',
      arrivalTime: '16 Jul, 09:00',
      company: 'KLM',
      reference: 'KL-1234',
      cost: '$1,200',
      confirmed: true
    },
    {
      id: '2',
      type: 'Transfer',
      from: 'Aeropuerto DPS',
      to: 'The Mulia Resort',
      departureTime: '16 Jul, 10:00',
      arrivalTime: '16 Jul, 11:30',
      company: 'Bali Transfer',
      cost: '$45',
      confirmed: true
    }
  ];

  expenses: Expense[] = [
    { id: '1', description: 'Vuelos Madrid-Bali', amount: 1200, category: 'Transporte', date: '2025-07-15' },
    { id: '2', description: 'Hotel The Mulia (5 noches)', amount: 1400, category: 'Alojamiento', date: '2025-07-15' },
    { id: '3', description: 'Transfer aeropuerto', amount: 45, category: 'Transporte', date: '2025-07-15' },
    { id: '4', description: 'Cena de bienvenida', amount: 35, category: 'Comida', date: '2025-07-15' },
    { id: '5', description: 'Tour Ubud', amount: 60, category: 'Actividades', date: '2025-07-16' }
  ];

  // ===== PROPIEDADES CALCULADAS =====
  get totalSpent(): number {
    return this.expenses.reduce((total, expense) => total + expense.amount, 0);
  }

  get budgetRemaining(): number {
    const budget = parseFloat(this.trip?.budget?.replace(/[^0-9.-]+/g, '') || '0');
    return budget - this.totalSpent;
  }

  get budgetUsedPercentage(): number {
    const budget = parseFloat(this.trip?.budget?.replace(/[^0-9.-]+/g, '') || '0');
    return budget > 0 ? Math.min((this.totalSpent / budget) * 100, 100) : 0;
  }

  get isOverBudget(): boolean {
    return this.budgetRemaining < 0;
  }

  get expenseCategories() {
    const categories = new Map();
    
    this.expenses.forEach(expense => {
      if (categories.has(expense.category)) {
        categories.set(expense.category, categories.get(expense.category) + expense.amount);
      } else {
        categories.set(expense.category, expense.amount);
      }
    });

    return Array.from(categories.entries()).map(([name, amount]) => ({
      name,
      amount,
      icon: this.getExpenseIcon(name),
      color: this.getCategoryColor(name)
    }));
  }

  constructor() {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.tripId = params['id'];
      this.loadTripDetails();
    });
  }

  // ===== MÉTODOS DE CARGA DE DATOS =====
  async loadTripDetails() {
    // Simular carga de datos del viaje
    // En un proyecto real, aquí harías una llamada a la API
    
    // Mock data basado en el ID
    this.trip = {
      id: this.tripId,
      destination: 'Bali, Indonesia',
      country: 'Indonesia',
      startDate: '2025-07-15',
      endDate: '2025-07-25',
      duration: 10,
      travelers: 2,
      budget: '$2,500',
      status: 'active',
      image: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=800',
      completionPercentage: 85,
      daysUntilTrip: 52,
      isFavorite: false,
      tripType: 'leisure'
    };

    // Calcular días hasta el viaje
    if (this.trip.startDate) {
      const today = new Date();
      const tripDate = new Date(this.trip.startDate);
      const timeDiff = tripDate.getTime() - today.getTime();
      this.trip.daysUntilTrip = Math.ceil(timeDiff / (1000 * 3600 * 24));
    }
  }

  // ===== MÉTODOS DE NAVEGACIÓN =====
  selectContentTab(tabId: string) {
    this.selectedContentTab = tabId;
  }

  // ===== MÉTODOS DE ACCIONES PRINCIPALES =====
  async toggleFavorite() {
    if (this.trip) {
      this.trip.isFavorite = !this.trip.isFavorite;
      const message = this.trip.isFavorite ? 'Agregado a favoritos' : 'Eliminado de favoritos';
      this.presentToast(message, 'success');
    }
  }

  async shareTrip() {
    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Compartir viaje',
      buttons: [
        {
          text: 'Copiar enlace',
          icon: 'link-outline',
          handler: () => this.copyTripLink()
        },
        {
          text: 'Compartir en redes sociales',
          icon: 'share-social-outline',
          handler: () => this.shareToSocial()
        },
        {
          text: 'Enviar por email',
          icon: 'mail-outline',
          handler: () => this.shareByEmail()
        },
        {
          text: 'Cancelar',
          icon: 'close',
          handler: () => {}
        }
      ]
    });
    await actionSheet.present();
  }

  async showMoreOptions() {
    if (!this.trip) return;

    const buttons = [
      {
        text: 'Editar viaje',
        icon: 'create-outline',
        handler: () => this.editTrip()
      },
      {
        text: 'Duplicar viaje',
        icon: 'copy-outline',
        handler: () => this.duplicateTrip()
      }
    ];

    if (this.trip.status === 'active') {
      buttons.push({
        text: 'Marcar como completado',
        icon: 'checkmark-circle-outline',
        handler: () => this.markAsCompleted()
      });
    }

    buttons.push(
      {
        text: 'Eliminar viaje',
        icon: 'trash-outline',
        handler: () => this.deleteTrip()
      },
      {
        text: 'Cancelar',
        icon: 'close',
        handler: () => {}
      }
    );

    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Opciones del viaje',
      buttons
    });
    await actionSheet.present();
  }

  async quickActions() {
    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Acciones rápidas',
      buttons: [
        {
          text: 'Agregar actividad',
          icon: 'calendar-outline',
          handler: () => this.addActivity(0)
        },
        {
          text: 'Agregar lugar',
          icon: 'location-outline',
          handler: () => this.addPlace()
        },
        {
          text: 'Agregar gasto',
          icon: 'wallet-outline',
          handler: () => this.addExpense()
        },
        {
          text: 'Agregar transporte',
          icon: 'airplane-outline',
          handler: () => this.addTransport()
        },
        {
          text: 'Cancelar',
          icon: 'close',
          handler: () => {}
        }
      ]
    });
    await actionSheet.present();
  }

  // ===== MÉTODOS DE ITINERARIO =====
  editItinerary() {
    this.presentToast('Función de editar itinerario próximamente', 'primary');
  }

  addActivity(dayIndex: number) {
    this.presentToast('Función de agregar actividad próximamente', 'primary');
  }

  addDay() {
    this.presentToast('Función de agregar día próximamente', 'primary');
  }

  // ===== MÉTODOS DE LUGARES =====
  viewOnMap() {
    this.presentToast('Función de mapa próximamente', 'primary');
  }

  viewPlaceDetail(place: Place) {
    this.presentToast(`Ver detalles de ${place.name}`, 'primary');
  }

  addPlace() {
    this.presentToast('Función de agregar lugar próximamente', 'primary');
  }

  // ===== MÉTODOS DE ALOJAMIENTO =====
  editAccommodation() {
    this.presentToast('Función de editar alojamiento próximamente', 'primary');
  }

  viewHotelDetails(hotel: Accommodation) {
    this.presentToast(`Ver detalles de ${hotel.name}`, 'primary');
  }

  getDirections(hotel: Accommodation) {
    this.presentToast(`Direcciones a ${hotel.name}`, 'primary');
  }

  // ===== MÉTODOS DE TRANSPORTE =====
  editTransport() {
    this.presentToast('Función de editar transporte próximamente', 'primary');
  }

  viewTicket(transport: Transportation) {
    this.presentToast(`Ver ticket de ${transport.type}`, 'primary');
  }

  checkIn(transport: Transportation) {
    this.presentToast(`Check-in para ${transport.type}`, 'primary');
  }

  addTransport() {
    this.presentToast('Función de agregar transporte próximamente', 'primary');
  }

  // ===== MÉTODOS DE GASTOS =====
  addExpense() {
    this.presentToast('Función de agregar gasto próximamente', 'primary');
  }

  editExpense(expense: Expense) {
    this.presentToast(`Editar gasto: ${expense.description}`, 'primary');
  }

  // ===== MÉTODOS DE ACCIONES GENERALES =====
  editTrip() {
    this.router.navigate(['/main/trip-planner'], {
      queryParams: { editId: this.tripId, from: 'trip-detail' }
    });
  }

  async duplicateTrip() {
    const alert = await this.alertCtrl.create({
      header: 'Duplicar viaje',
      message: '¿Quieres crear una copia de este viaje?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Duplicar',
          handler: () => {
            this.presentToast('Viaje duplicado como borrador', 'success');
            // Aquí navegarías a la nueva copia
          }
        }
      ]
    });
    await alert.present();
  }

  async markAsCompleted() {
    if (!this.trip) return;

    const alert = await this.alertCtrl.create({
      header: 'Marcar como completado',
      message: '¿Tu viaje ha terminado? Podrás calificarlo después.',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Completar',
          handler: () => {
            if (this.trip) {
              this.trip.status = 'completed';
              this.trip.completionPercentage = 100;
              this.presentToast('¡Viaje marcado como completado!', 'success');
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteTrip() {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar viaje',
      message: '¿Estás seguro? Esta acción no se puede deshacer.',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          handler: () => {
            this.presentToast('Viaje eliminado', 'success');
            this.router.navigate(['/main/my-trips']);
          }
        }
      ]
    });
    await alert.present();
  }

  // ===== MÉTODOS DE COMPARTIR =====
  async copyTripLink() {
    const url = `${window.location.origin}/trip/${this.tripId}`;
    await navigator.clipboard.writeText(url);
    this.presentToast('Enlace copiado al portapapeles', 'success');
  }

  shareToSocial() {
    this.presentToast('Compartir en redes sociales próximamente', 'primary');
  }

  shareByEmail() {
    this.presentToast('Enviar por email próximamente', 'primary');
  }

  // ===== MÉTODOS AUXILIARES =====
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

  formatDate(dateString: string): string {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'short',
      day: 'numeric', 
      month: 'short' 
    };
    
    return date.toLocaleDateString('es-ES', options);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'active': return 'primary';
      case 'completed': return 'success';
      case 'draft': return 'warning';
      case 'cancelled': return 'danger';
      default: return 'medium';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'active': return 'Activo';
      case 'completed': return 'Completado';
      case 'draft': return 'Borrador';
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  }

  getTransportIcon(type: string): string {
    switch (type.toLowerCase()) {
      case 'vuelo': return 'airplane-outline';
      case 'tren': return 'train-outline';
      case 'bus': return 'bus-outline';
      case 'transfer': return 'car-outline';
      case 'taxi': return 'car-outline';
      default: return 'navigate-outline';
    }
  }

  getExpenseIcon(category: string): string {
    switch (category.toLowerCase()) {
      case 'transporte': return 'airplane-outline';
      case 'alojamiento': return 'bed-outline';
      case 'comida': return 'restaurant-outline';
      case 'actividades': return 'trail-sign-outline';
      case 'compras': return 'bag-outline';
      default: return 'wallet-outline';
    }
  }

  getCategoryColor(category: string): string {
    switch (category.toLowerCase()) {
      case 'transporte': return 'primary';
      case 'alojamiento': return 'secondary';
      case 'comida': return 'tertiary';
      case 'actividades': return 'success';
      case 'compras': return 'warning';
      default: return 'medium';
    }
  }

  getStarsArray(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  private async presentToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      color,
      position: 'bottom'
    });
    toast.present();
  }
  // ===== MÉTODO DE NAVEGACIÓN PARA VOLVER =====
goBack() {
  // Verificar si vino desde una página específica
  const from = this.route.snapshot.queryParams['from'];
  
  if (from === 'my-trips') {
    this.router.navigate(['/main/my-trips']);
  } else if (from === 'explore') {
    this.router.navigate(['/main/explore']);
  } else {
    // Si no hay origen específico, usar el historial del navegador
    window.history.back();
  }
}
}