import { Injectable } from '@angular/core';
import { UtilsService } from './utils.service';

@Injectable({
  providedIn: 'root'
})
export class AvatarService {

  private colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57',
    '#FF9FF3', '#54A0FF', '#5F27CD', '#00D2D3', '#FF9F43',
    '#10AC84', '#EE5A6F', '#0ABDE3', '#3867D6', '#8854D0'
  ];

  constructor(private utilsSvc: UtilsService) {}

  /**
   * Generar iniciales del usuario
   */
  getUserInitials(name?: string): string {
    // Si no se pasa nombre, obtenerlo del localStorage
    if (!name) {
      const currentUser = this.utilsSvc.getFromLocalStorage('user');
      name = currentUser?.name || currentUser?.displayName || 'Usuario';
    }

    const words = name.trim().split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  }

  /**
   * Generar color de fondo basado en el nombre
   */
  getAvatarColor(name?: string): string {
    // Si no se pasa nombre, obtenerlo del localStorage
    if (!name) {
      const currentUser = this.utilsSvc.getFromLocalStorage('user');
      name = currentUser?.name || currentUser?.displayName || 'Usuario';
    }

    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return this.colors[Math.abs(hash) % this.colors.length];
  }
}