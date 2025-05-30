// src/app/pages/main/explore/explore.page.ts
import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ActionSheetController, ToastController } from '@ionic/angular';

// Interfaz para los destinos
interface Destination {
  id: string;
  name: string;
  country: string;
  description: string;
  image: string;
  priceFrom: string;
  rating: number;
  reviews: number;
  duration: string;
  features: string[];
  category: string[];
  isFavorite: boolean;
  isNew?: boolean;
  isHot?: boolean;
}

// Interfaz para los filtros
interface Filter {
  id: string;
  name: string;
  icon: string;
  active: boolean;
}

@Component({
  selector: 'app-explore',
  templateUrl: './explore.page.html',
  styleUrls: ['./explore.page.scss'],
  standalone: false
})
export class ExplorePage implements OnInit {

  private router = inject(Router);
  private actionSheetCtrl = inject(ActionSheetController);
  private toastCtrl = inject(ToastController);

  // ===== PROPIEDADES PRINCIPALES =====
  searchTerm: string = '';
  isLoading: boolean = true;
  
  // ===== FILTROS DISPONIBLES =====
  filters: Filter[] = [
    { id: 'playa', name: 'Playa', icon: 'sunny-outline', active: false },
    { id: 'ciudad', name: 'Ciudad', icon: 'business-outline', active: false },
    { id: 'aventura', name: 'Aventura', icon: 'trail-sign-outline', active: false },
    { id: 'cultura', name: 'Cultura', icon: 'library-outline', active: false },
    { id: 'naturaleza', name: 'Naturaleza', icon: 'leaf-outline', active: false },
    { id: 'gastronomia', name: 'Gastronomía', icon: 'restaurant-outline', active: false }
  ];

  // ===== DESTINOS DESTACADOS (CARRUSEL) =====
  featuredDestinations: Destination[] = [
    {
      id: '1',
      name: 'Bali, Indonesia',
      country: 'Indonesia',
      description: 'Paraíso tropical con templos antiguos y playas de ensueño.',
      image: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=800',
      priceFrom: '$1,200',
      rating: 4.8,
      reviews: 2840,
      duration: '7-10 días',
      features: ['Templos', 'Playas', 'Spa'],
      category: ['playa', 'cultura', 'naturaleza'],
      isFavorite: false,
      isHot: true
    },
    {
      id: '2', 
      name: 'Santorini, Grecia',
      country: 'Grecia',
      description: 'Islas volcánicas con arquitectura blanca y atardeceres únicos.',
      image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800',
      priceFrom: '$1,800',
      rating: 4.9,
      reviews: 1950,
      duration: '5-7 días',
      features: ['Atardeceres', 'Vino', 'Historia'],
      category: ['playa', 'cultura'],
      isFavorite: true,
      isNew: true
    },
    {
      id: '3',
      name: 'Tokio, Japón',
      country: 'Japón', 
      description: 'Metrópolis futurista que combina tradición y modernidad.',
      image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
      priceFrom: '$2,200',
      rating: 4.7,
      reviews: 3200,
      duration: '6-8 días',
      features: ['Tecnología', 'Gastronomía', 'Templos'],
      category: ['ciudad', 'cultura', 'gastronomia'],
      isFavorite: false
    }
  ];

  // ===== TODOS LOS DESTINOS =====
  allDestinations: Destination[] = [
    // Incluir los destacados más otros destinos
    ...this.featuredDestinations,
    {
      id: '4',
      name: 'Machu Picchu, Perú',
      country: 'Perú',
      description: 'Ciudadela inca en los Andes, una maravilla del mundo.',
      image: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800',
      priceFrom: '$1,500',
      rating: 4.6,
      reviews: 1850,
      duration: '4-6 días',
      features: ['Historia', 'Trekking', 'Cultura'],
      category: ['aventura', 'cultura', 'naturaleza'],
      isFavorite: false,
      isNew: true
    },
    {
      id: '5',
      name: 'París, Francia',
      country: 'Francia',
      description: 'La ciudad del amor con arte, gastronomía y arquitectura.',
      image: 'https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=800',
      priceFrom: '$1,900',
      rating: 4.5,
      reviews: 4200,
      duration: '5-7 días',
      features: ['Arte', 'Gastronomía', 'Romance'],
      category: ['ciudad', 'cultura', 'gastronomia'],
      isFavorite: false,
      isHot: true
    },
    {
      id: '6',
      name: 'Maldivas',
      country: 'Maldivas',
      description: 'Atolones paradisíacos con aguas cristalinas y resorts de lujo.',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
      priceFrom: '$3,500',
      rating: 4.9,
      reviews: 1200,
      duration: '7-14 días',
      features: ['Buceo', 'Lujo', 'Romance'],
      category: ['playa', 'naturaleza'],
      isFavorite: true
    }
  ];

  // ===== DESTINOS FILTRADOS =====
  filteredDestinations: Destination[] = [];

  constructor() {}

  ngOnInit() {
    this.loadDestinations();
  }

  // ===== MÉTODOS DE CARGA DE DATOS =====
  async loadDestinations() {
    this.isLoading = true;
    
    // Simular carga de datos
    setTimeout(() => {
      this.filteredDestinations = [...this.allDestinations];
      this.isLoading = false;
    }, 1500);
  }

  // ===== MÉTODOS DE BÚSQUEDA Y FILTROS =====
  onSearchChange(event: any) {
    this.searchTerm = event.detail.value;
    this.filterDestinations();
  }

  toggleFilter(filter: Filter) {
    filter.active = !filter.active;
    this.filterDestinations();
    
    // Mostrar toast de feedback
    this.presentToast(
      filter.active 
        ? `Filtro "${filter.name}" activado` 
        : `Filtro "${filter.name}" desactivado`,
      'primary'
    );
  }

  filterDestinations() {
    let filtered = [...this.allDestinations];

    // Filtrar por término de búsqueda
    if (this.searchTerm && this.searchTerm.trim() !== '') {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(dest =>
        dest.name.toLowerCase().includes(searchLower) ||
        dest.country.toLowerCase().includes(searchLower) ||
        dest.description.toLowerCase().includes(searchLower) ||
        dest.features.some(feature => feature.toLowerCase().includes(searchLower))
      );
    }

    // Filtrar por categorías activas
    const activeFilters = this.filters.filter(f => f.active).map(f => f.id);
    if (activeFilters.length > 0) {
      filtered = filtered.filter(dest =>
        activeFilters.some(filterId => dest.category.includes(filterId))
      );
    }

    this.filteredDestinations = filtered;
  }

  // ===== MÉTODOS DE INTERACCIÓN =====
  async toggleFavorite(destination: Destination, event: Event) {
    event.stopPropagation(); // Evitar que se active el click del card
    
    destination.isFavorite = !destination.isFavorite;
    
    // Aquí podrías guardar en Firebase o localStorage
    this.saveFavoriteToStorage(destination);
    
    await this.presentToast(
      destination.isFavorite 
        ? `${destination.name} agregado a favoritos` 
        : `${destination.name} eliminado de favoritos`,
      destination.isFavorite ? 'success' : 'medium'
    );
  }

  viewDestination(destination: Destination) {
    // Navegar a la página de detalles del destino
    this.router.navigate(['/main/destination-detail', destination.id], {
      queryParams: { 
        from: 'explore',
        name: destination.name 
      }
    });
  }

  viewAllFeatured() {
    // Mostrar todos los destinos destacados
    this.searchTerm = '';
    this.filteredDestinations = [...this.featuredDestinations];
  }

  async openSortModal() {
    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Ordenar destinos por:',
      buttons: [
        {
          text: 'Precio: Menor a Mayor',
          icon: 'arrow-up',
          handler: () => this.sortDestinations('price-asc')
        },
        {
          text: 'Precio: Mayor a Menor',
          icon: 'arrow-down',
          handler: () => this.sortDestinations('price-desc')
        },
        {
          text: 'Mejor Calificación',
          icon: 'star',
          handler: () => this.sortDestinations('rating')
        },
        {
          text: 'Más Populares',
          icon: 'trending-up',
          handler: () => this.sortDestinations('popular')
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });

    await actionSheet.present();
  }

  sortDestinations(sortType: string) {
    switch (sortType) {
      case 'price-asc':
        this.filteredDestinations.sort((a, b) => 
          parseInt(a.priceFrom.replace(/[^0-9]/g, '')) - parseInt(b.priceFrom.replace(/[^0-9]/g, ''))
        );
        break;
      case 'price-desc':
        this.filteredDestinations.sort((a, b) => 
          parseInt(b.priceFrom.replace(/[^0-9]/g, '')) - parseInt(a.priceFrom.replace(/[^0-9]/g, ''))
        );
        break;
      case 'rating':
        this.filteredDestinations.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
        this.filteredDestinations.sort((a, b) => b.reviews - a.reviews);
        break;
    }
    
    this.presentToast('Destinos ordenados', 'success');
  }

  createTripFromExplore() {
    // Navegar al planificador de viajes
    this.router.navigate(['/main/trip-planner'], {
      queryParams: { from: 'explore' }
    });
  }

  // ===== MÉTODOS AUXILIARES =====
  getStarsArray(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  trackByDestination(index: number, destination: Destination): string {
    return destination.id;
  }

  private saveFavoriteToStorage(destination: Destination) {
    // Guardar favoritos en localStorage (temporalmente)
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    
    if (destination.isFavorite) {
      favorites.push(destination.id);
    } else {
      const index = favorites.indexOf(destination.id);
      if (index > -1) favorites.splice(index, 1);
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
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
}