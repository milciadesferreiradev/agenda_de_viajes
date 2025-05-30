// src/app/pages/main/home/home.page.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UtilsService } from 'src/app/services/utils.service';
import { TripService } from 'src/app/services/trip.service';

// Interfaces simplificadas
interface User {
  name: string;
  email: string;
}

interface Trip {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  daysUntilTrip: number;
}

interface Destination {
  id: string;
  name: string;
  country: string;
  rating: number;
}

interface UserStats {
  totalTrips: number;
  completedTrips: number;
  upcomingTrips: number;
  countriesVisited: number;
}

interface DailyTip {
  title: string;
  description: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false
})
export class HomePage implements OnInit {

  // ===== PROPIEDADES PRINCIPALES =====
  user: User | null = null;
  nextTrip: Trip | null = null;
  isLoadingStats: boolean = true;

  // ===== ESTADÍSTICAS DESDE BD =====
  userStats: UserStats = {
    totalTrips: 0,
    completedTrips: 0,
    upcomingTrips: 0,
    countriesVisited: 0
  };

  // ===== DESTINOS RECOMENDADOS SIMPLES =====
  recommendedDestinations: Destination[] = [
    {
      id: '1',
      name: 'Santorini',
      country: 'Grecia',
      rating: 4.9
    },
    {
      id: '2',
      name: 'Kyoto',
      country: 'Japón',
      rating: 4.8
    },
    {
      id: '3',
      name: 'Machu Picchu',
      country: 'Perú',
      rating: 4.7
    }
  ];

  // ===== TIP DIARIO =====
  dailyTip: DailyTip = {
    title: 'Documenta tus viajes',
    description: 'Lleva un diario para recordar los pequeños detalles de cada aventura.'
  };

  constructor(
    private router: Router,
    private utilsSvc: UtilsService,
    private tripSvc: TripService
  ) {}

  ngOnInit() {
    this.loadUserData();
    this.loadUserStatsFromDB();
    this.loadNextTripFromDB();
  }

  ionViewWillEnter() {
    // Actualizar estadísticas y próximo viaje cada vez que se entra a Home
    this.loadUserStatsFromDB();
    this.loadNextTripFromDB();
  }

  // ===== MÉTODOS DE CARGA =====
  loadUserData() {
    const userData = this.utilsSvc.getFromLocalStorage('user');
    if (userData) {
      this.user = {
        name: userData.name || 'Viajero',
        email: userData.email || ''
      };
    }
  }

  // ===== CARGA DE PRÓXIMO VIAJE DESDE BD (MISMO ESQUEMA QUE MIS VIAJES) =====
  async loadNextTripFromDB() {
    try {
      console.log('🔍 Cargando próximo viaje...');
      
      // Usar el mismo método que "mis viajes" - obtener todos los viajes
      const allTrips = await this.tripSvc.getTrips();
      console.log('📊 Todos los viajes:', allTrips);
      
      if (allTrips && allTrips.length > 0) {
        // Filtrar solo viajes NO visitados (próximos)
        const upcomingTrips = allTrips.filter(trip => !trip.visited);
        console.log('⏰ Viajes próximos:', upcomingTrips);
        
        if (upcomingTrips.length > 0) {
          // Tomar el primer viaje próximo (igual que en mis viajes)
          const nextTripData = upcomingTrips[0];
          console.log('🎯 Próximo viaje:', nextTripData);
          
          // Calcular días hasta el viaje
          let daysUntilTrip = 0;
          if (nextTripData.startDate) {
            const today = new Date();
            const tripDate = new Date(nextTripData.startDate);
            const timeDiff = tripDate.getTime() - today.getTime();
            daysUntilTrip = Math.ceil(timeDiff / (1000 * 3600 * 24));
          }

          this.nextTrip = {
            id: nextTripData.id || '',
            destination: nextTripData.destination || 'Destino',
            startDate: nextTripData.startDate || '',
            endDate: nextTripData.endDate || '',
            daysUntilTrip: daysUntilTrip > 0 ? daysUntilTrip : 0
          };
          
          console.log('✅ Próximo viaje configurado:', this.nextTrip);
        } else {
          console.log('❌ No hay viajes próximos');
          this.nextTrip = null;
        }
      } else {
        console.log('❌ No hay viajes en la BD');
        this.nextTrip = null;
      }

    } catch (error) {
      console.error('❌ Error:', error);
      this.nextTrip = null;
    }
  }

  loadNextTrip() {
    // Simular próximo viaje
    this.nextTrip = {
      id: '1',
      destination: 'Bali, Indonesia',
      startDate: '2025-07-15',
      endDate: '2025-07-25',
      daysUntilTrip: 52
    };

    // Calcular días hasta el viaje
    if (this.nextTrip.startDate) {
      const today = new Date();
      const tripDate = new Date(this.nextTrip.startDate);
      const timeDiff = tripDate.getTime() - today.getTime();
      this.nextTrip.daysUntilTrip = Math.ceil(timeDiff / (1000 * 3600 * 24));
    }
  }

  // ===== CARGA DE ESTADÍSTICAS DESDE BD (MISMO ESQUEMA QUE MIS VIAJES) =====
  async loadUserStatsFromDB() {
    try {
      console.log('📈 Cargando estadísticas...');
      this.isLoadingStats = true;

      // Usar el mismo método que "mis viajes"
      const allTrips = await this.tripSvc.getTrips();
      console.log('📊 Total de viajes encontrados:', allTrips.length);
      
      if (allTrips && allTrips.length > 0) {
        // Calcular estadísticas (mismo patrón que el perfil)
        const totalTrips = allTrips.length;
        const completedTrips = allTrips.filter(trip => trip.visited === true).length;
        const upcomingTrips = allTrips.filter(trip => trip.visited === false).length;
        
        // Países únicos de viajes completados
        const visitedCountries = new Set(
          allTrips
            .filter(trip => trip.visited === true)
            .map(trip => trip.destination?.split(',').pop()?.trim() || trip.destination)
            .filter(country => country)
        );

        this.userStats = {
          totalTrips,
          completedTrips,
          upcomingTrips,
          countriesVisited: visitedCountries.size
        };
        
        console.log('✅ Estadísticas:', this.userStats);
      } else {
        // Sin viajes
        this.userStats = {
          totalTrips: 0,
          completedTrips: 0,
          upcomingTrips: 0,
          countriesVisited: 0
        };
      }

    } catch (error) {
      console.error('❌ Error estadísticas:', error);
      this.userStats = {
        totalTrips: 0,
        completedTrips: 0,
        upcomingTrips: 0,
        countriesVisited: 0
      };
    } finally {
      this.isLoadingStats = false;
    }
  }

  loadUserStats() {
    // Aquí podrías cargar stats reales desde Firebase
    // Por ahora usamos los datos de ejemplo
  }

  // ===== MÉTODOS DE NAVEGACIÓN =====
  navigateTo(route: string) {
    this.router.navigate([route]);
  }

  viewTripDetail(trip: Trip) {
    this.router.navigate(['/main/trip-detail', trip.id]);
  }

  viewDestinationDetail(destination: Destination) {
    // Por ahora redirige a explorar
    this.router.navigate(['/main/explore']);
  }

  // ===== MÉTODOS AUXILIARES =====
  getGreeting(): string {
    const hour = new Date().getHours();
    
    if (hour < 12) {
      return 'Buenos días';
    } else if (hour < 18) {
      return 'Buenas tardes';
    } else {
      return 'Buenas noches';
    }
  }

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
}