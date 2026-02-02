export interface AppModule {
  id: string;
  name: string;
  description: string;
  functions?: string[]; // List of Function IDs
  createdAt?: string;
  updatedAt?: string;
}

export interface AppFunction {
  id: string;
  name: string;
  description: string;
  moduleId?: string; // Optional now, as relationship is stored in Module
  createdAt?: string;
  updatedAt?: string;
}