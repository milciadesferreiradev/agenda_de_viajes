// src/app/models/trip.models.ts
export interface Trip {
  id?: string;
  destination: string;
  startDate: string;
  endDate: string;
  
  // Nuevos campos del formulario
  budget?: number;
  travelers?: string;
  tripType?: 'leisure' | 'business' | 'adventure' | 'romantic' | 'family';
  
  // Campos existentes
  notes?: string;
  visited: boolean;
  activities: Activity[];
  createdAt?: Date;
  updatedAt?: Date;
  
  // Campo para el usuario (recomendado para multi-usuario)
  userId?: string;
}

export interface Activity {
  id?: string;
  title: string;
  description?: string;
  date: string;
  time?: string;
  location?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category: 'transport' | 'accommodation' | 'food' | 'sightseeing' | 'entertainment' | 'other';
}