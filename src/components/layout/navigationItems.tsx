import type { ReactNode } from 'react'
import { PATHS } from '../../app/paths.ts'
import {
  CalendarIcon,
  ChecklistIcon,
  ChefHatIcon,
  HeartIcon,
  JarIcon,
  PotIcon,
} from '../icons/Icons.tsx'

export type NavigationItem = {
  to: string
  label: string
  description: string
  icon: ReactNode
}

/** Destinations inside My Kitchen, shared by the desktop menu and the Kitchen page. */
export const KITCHEN_ITEMS: NavigationItem[] = [
  {
    to: PATHS.kitchen,
    label: 'Kitchen overview',
    description: 'Your private cooking space',
    icon: <PotIcon />,
  },
  {
    to: PATHS.planner,
    label: 'Meal planner',
    description: 'Plan breakfast, lunch, dinner and snacks',
    icon: <CalendarIcon />,
  },
  {
    to: PATHS.lists,
    label: 'Shopping lists',
    description: 'Grocery lists built from your recipes',
    icon: <ChecklistIcon />,
  },
  {
    to: PATHS.pantry,
    label: 'Pantry',
    description: 'Track what you have on hand',
    icon: <JarIcon />,
  },
  {
    to: PATHS.favorites,
    label: 'Favorites',
    description: 'Recipes you love, saved privately',
    icon: <HeartIcon />,
  },
  {
    to: PATHS.assistant,
    label: 'AI Chef',
    description: 'Cooking help and substitution ideas',
    icon: <ChefHatIcon />,
  },
]
