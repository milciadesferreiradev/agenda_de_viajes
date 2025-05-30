import { Injectable } from '@angular/core';
import { FirebaseService } from './firebase.service';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  query,
  orderBy,
  where,
  onSnapshot,
  Timestamp
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Activity, Trip } from '../models/trip.models';

@Injectable({
  providedIn: 'root'
})
export class TripService {

  private db = getFirestore();
  private collectionPath = 'trips';

  constructor(private firebaseSvc: FirebaseService) {}

  // Crear un nuevo viaje
  async addTrip(trip: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>) {
    const tripData = {
      ...trip,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const tripsRef = collection(this.db, this.collectionPath);
    return await addDoc(tripsRef, tripData);
  }

  // Obtener todos los viajes
  async getTrips(): Promise<Trip[]> {
    const tripsRef = collection(this.db, this.collectionPath);
    const q = query(tripsRef, orderBy('startDate', 'desc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Trip));
  }

  // Obtener viajes próximos (no visitados)
  async getUpcomingTrips(): Promise<Trip[]> {
    const tripsRef = collection(this.db, this.collectionPath);
    const q = query(
      tripsRef, 
      where('visited', '==', false),
      orderBy('startDate', 'asc')
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Trip));
  }

  // Obtener viajes completados
  async getCompletedTrips(): Promise<Trip[]> {
    const tripsRef = collection(this.db, this.collectionPath);
    const q = query(
      tripsRef, 
      where('visited', '==', true),
      orderBy('endDate', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Trip));
  }

  // Obtener un viaje por ID
  getTripById(id: string): Observable<Trip> {
    return new Observable(observer => {
      const docRef = doc(this.db, `${this.collectionPath}/${id}`);
      const unsubscribe = onSnapshot(docRef, (doc) => {
        if (doc.exists()) {
          observer.next({ id: doc.id, ...doc.data() } as Trip);
        }
      });
      return () => unsubscribe();
    });
  }

  // Actualizar viaje por ID
  async updateTrip(id: string, trip: Partial<Trip>) {
    const tripData = {
      ...trip,
      updatedAt: new Date()
    };
    
    const docRef = doc(this.db, `${this.collectionPath}/${id}`);
    return await updateDoc(docRef, tripData);
  }

  // Eliminar viaje por ID
  async deleteTrip(id: string) {
    const docRef = doc(this.db, `${this.collectionPath}/${id}`);
    return await deleteDoc(docRef);
  }

  // Marcar viaje como visitado
  async markTripAsVisited(id: string) {
    return await this.updateTrip(id, { visited: true });
  }

  // Agregar actividad a un viaje
  async addActivityToTrip(tripId: string, activity: Omit<Activity, 'id'>) {
    const trip = await this.getTripById(tripId).toPromise();
    if (trip) {
      const newActivity: Activity = {
        ...activity,
        id: Date.now().toString() // Simple ID generation
      };
      
      const updatedActivities = [...(trip.activities || []), newActivity];
      await this.updateTrip(tripId, { activities: updatedActivities });
    }
  }

  // Actualizar actividad
  async updateActivity(tripId: string, activityId: string, updates: Partial<Activity>) {
    const trip = await this.getTripById(tripId).toPromise();
    if (trip && trip.activities) {
      const updatedActivities = trip.activities.map(activity => 
        activity.id === activityId ? { ...activity, ...updates } : activity
      );
      await this.updateTrip(tripId, { activities: updatedActivities });
    }
  }

  // Eliminar actividad
  async deleteActivity(tripId: string, activityId: string) {
    const trip = await this.getTripById(tripId).toPromise();
    if (trip && trip.activities) {
      const updatedActivities = trip.activities.filter(activity => activity.id !== activityId);
      await this.updateTrip(tripId, { activities: updatedActivities });
    }
  }

  // Marcar actividad como completada
  async toggleActivityCompletion(tripId: string, activityId: string) {
    const trip = await this.getTripById(tripId).toPromise();
    if (trip && trip.activities) {
      const activity = trip.activities.find(a => a.id === activityId);
      if (activity) {
        await this.updateActivity(tripId, activityId, { completed: !activity.completed });
      }
    }
  }
}

