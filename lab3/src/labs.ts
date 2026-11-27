import type { ComponentType } from 'react';
import Lab1 from './pages/Lab1';
import Lab2 from './pages/Lab2';
import Lab3 from './pages/Lab3';

export interface Lab {
  id: number;
  name: string;
  component: ComponentType;
}

export const labs: Lab[] = [
  { id: 1, name: 'Введение в веб-разработку', component: Lab1 },
  { id: 2, name: 'Основы HTML и CSS', component: Lab2 },
  { id: 3, name: 'React компоненты и навигация', component: Lab3 },
];
