import { Component, OnInit } from '@angular/core';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
// Ajusta estas rutas según tu estructura de carpetas
import { FirebaseService } from 'src/app/services/firebase.service';
import { UtilsService } from 'src/app/services/utils.service';
import { AvatarService } from 'src/app/services/avatar.service';

// Interface para tipar los datos del usuario
interface UserProfile {
  uid?: string;
  displayName: string;
  email: string;
  photoURL?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false
})
export class ProfilePage implements OnInit {
  
  // Datos del usuario
  userProfile: UserProfile = {
    displayName: '',
    email: '',
    photoURL: ''
  };

  private currentUser: any;

  constructor(
    private alertController: AlertController,
    private loadingController: LoadingController,
    private toastController: ToastController,
    private firebaseSvc: FirebaseService,
    private utilsSvc: UtilsService,
    private avatarSvc: AvatarService
  ) {}

  ngOnInit() {
    this.getCurrentUser();
    this.loadUserProfile();
  }

  /**
   * Obtener usuario actual
   */
  private getCurrentUser() {
    this.currentUser = this.utilsSvc.getFromLocalStorage('user');
    if (this.currentUser) {
      this.userProfile.email = this.currentUser.email;
      this.userProfile.uid = this.currentUser.uid;
    }
  }

  /**
   * Cargar datos del perfil del usuario desde Firebase
   */
  private async loadUserProfile() {
    if (!this.currentUser?.uid) return;

    try {
      const loading = await this.loadingController.create({
        message: 'Cargando perfil...',
      });
      await loading.present();

      // Obtener datos del usuario desde Firebase
      const userDoc = await this.firebaseSvc.getDocument(`users/${this.currentUser.uid}`);
      
      if (userDoc) {
        this.userProfile = {
          uid: this.currentUser.uid,
          displayName: userDoc['name'] || userDoc['displayName'] || 'Usuario',
          email: this.currentUser.email,
          photoURL: userDoc['photoURL'] || '',
          createdAt: userDoc['createdAt'],
          updatedAt: userDoc['updatedAt']
        };
      } else {
        // Si no existe el documento, usar datos del auth
        this.userProfile = {
          uid: this.currentUser.uid,
          displayName: this.currentUser.name || 'Usuario',
          email: this.currentUser.email,
          photoURL: ''
        };
      }

      await loading.dismiss();
      
    } catch (error) {
      console.error('Error cargando perfil:', error);
      await this.loadingController.dismiss();
      this.showToast('Error al cargar el perfil', 'danger');
    }
  }

  /**
   * Cambiar contraseña reutilizando la lógica de forgot-password
   */
  async changePassword() {
    const alert = await this.alertController.create({
      header: 'Cambiar contraseña',
      message: 'Se enviará un enlace de recuperación a tu correo electrónico para cambiar tu contraseña.',
      inputs: [
        {
          name: 'email',
          type: 'email',
          placeholder: 'Confirma tu email',
          value: this.userProfile.email
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Enviar enlace',
          handler: async (data) => {
            if (!data.email || !this.isValidEmail(data.email)) {
              this.showToast('Por favor ingresa un email válido', 'warning');
              return false;
            }

            try {
              const loading = await this.loadingController.create({
                message: 'Enviando enlace...'
              });
              await loading.present();

              // Reutilizar el servicio de Firebase para enviar email de recuperación
              await this.firebaseSvc.sendReciveryEmail(data.email);
              
              await loading.dismiss();
              this.showToast('Enlace de recuperación enviado a tu email', 'success');
              return true;
              
            } catch (error) {
              await this.loadingController.dismiss();
              console.error('Error enviando enlace:', error);
              
              let errorMessage = 'Error al enviar el enlace';
              if (error.code === 'auth/user-not-found') {
                errorMessage = 'No se encontró una cuenta con este email';
              } else if (error.code === 'auth/invalid-email') {
                errorMessage = 'Email inválido';
              }
              
              this.showToast(errorMessage, 'danger');
              return false;
            }
          }
        }
      ]
    });
    await alert.present();
  }

  /**
   * Validar formato de email
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Generar iniciales del usuario para el avatar
   */
  getUserInitials(): string {
    return this.avatarSvc.getUserInitials(this.userProfile.displayName);
  }

  /**
   * Generar color de fondo para el avatar basado en el nombre
   */
  getAvatarColor(): string {
    return this.avatarSvc.getAvatarColor(this.userProfile.displayName);
  }

  /**
   * Mostrar toast con mensaje
   */
  private async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}