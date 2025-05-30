import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FirebaseService } from 'src/app/services/firebase.service';
import { UtilsService } from 'src/app/services/utils.service';
import { AvatarService } from 'src/app/services/avatar.service';

@Component({
  selector: 'app-side-menu',
  templateUrl: './side-menu.component.html',
  styleUrls: ['./side-menu.component.scss'],
  standalone: false
})
export class SideMenuComponent implements OnInit {
  
  currentUser: any = {};
  
  // Opciones del menú
  menuOptions = [
    {
      title: 'Inicio',
      url: '/main/home',
      icon: 'home-outline',
      color: 'primary'
    },
    {
      title: 'Explorar',
      url: '/main/explore',
      icon: 'compass-outline',
      color: 'tertiary'
    },
    {
      title: 'Mis Viajes',
      url: '/main/my-trips',
      icon: 'airplane-outline',
      color: 'warning'
    },
    {
      title: 'Planificar Viaje',
      url: '/main/trip-planner',
      icon: 'map-outline',
      color: 'success'
    },
    {
      title: 'Mi Perfil',
      url: '/main/profile',
      icon: 'person-outline',
      color: 'medium'
    }
  ];

  constructor(
    private router: Router,
    private firebaseSvc: FirebaseService,
    private utilsSvc: UtilsService,
    private avatarSvc: AvatarService
  ) {}

  ngOnInit() {
    this.getCurrentUser();
  }

  /**
   * Obtener usuario actual
   */
  getCurrentUser() {
    this.currentUser = this.utilsSvc.getFromLocalStorage('user') || {};
  }

  /**
   * Obtener iniciales del usuario usando el servicio
   */
  getUserInitials(): string {
    return this.avatarSvc.getUserInitials();
  }

  /**
   * Obtener color del avatar usando el servicio
   */
  getAvatarColor(): string {
    return this.avatarSvc.getAvatarColor();
  }

  /**
   * Obtener nombre para mostrar
   */
  getUserDisplayName(): string {
    return this.currentUser?.name || this.currentUser?.displayName || 'Usuario';
  }

  /**
   * Obtener email del usuario
   */
  getUserEmail(): string {
    return this.currentUser?.email || 'email@ejemplo.com';
  }

  /**
   * Navegar a una página
   */
  navigate(url: string) {
    console.log('Navegando a:', url); // Para debug
    this.router.navigateByUrl(url);
  }

  /**
   * Cerrar sesión
   */
  async signOut() {
    try {
      await this.firebaseSvc.signOut();
      // signOut ya maneja la navegación y limpieza
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  }
}