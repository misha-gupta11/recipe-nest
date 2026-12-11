import { ComingSoonPage } from '../../components/page/ComingSoonPage.tsx'
import {
  BookIcon,
  CalendarIcon,
  ChecklistIcon,
  ChefHatIcon,
  CompassIcon,
  HeartIcon,
  JarIcon,
  PlusIcon,
  PotIcon,
  SignInIcon,
  SlidersIcon,
  UserIcon,
} from '../../components/icons/Icons.tsx'
import { KITCHEN_ITEMS } from '../../components/layout/navigationItems.tsx'
import { PATHS } from '../paths.ts'

/*
 * Placeholder pages for features that aren't built yet. Each one says
 * what's planned and links to pages that exist. None of them imitates
 * the feature, shows sample data, or offers controls that don't work.
 */

const SAFETY_LINK = { to: PATHS.safety, label: 'How allergen information will work' }
const ABOUT_LINK = { to: PATHS.about, label: 'About RecipeNest' }

export function RecipesPage() {
  return (
    <ComingSoonPage
      title="Explore recipes"
      icon={<CompassIcon />}
      description="The shared RecipeNest library, open to everyone. No account needed to browse, search, filter or cook."
      planned={[
        'Search by recipe name or ingredient, and exclude ingredients you avoid.',
        'Filter by meal, cuisine, cooking tools, time, difficulty and rating.',
        'Filter by dietary lifestyle, allergens, intolerances and celiac needs.',
        'Recipe pages with serving-size scaling, metric and US units, cooking mode and step timers.',
        'Find recipes that match the ingredients already in your pantry.',
      ]}
      related={[{ to: PATHS.cookbooks, label: 'Cookbooks' }, SAFETY_LINK]}
    />
  )
}

export function CookbooksPage() {
  return (
    <ComingSoonPage
      title="Cookbooks"
      icon={<BookIcon />}
      description="Gather recipes into cookbooks: hand-picked collections, or saved filters that update automatically as new recipes are shared."
      planned={[
        'Dynamic cookbooks built from categories, tags, cuisines, ingredients and cooking tools.',
        'Hand-picked collections you can keep private or share publicly.',
        'Community cookbooks to browse for inspiration.',
      ]}
      note="Shared cookbooks will never reveal your allergy or dietary settings."
      related={[{ to: PATHS.recipes, label: 'Explore recipes' }]}
    />
  )
}

export function ContributePage() {
  return (
    <ComingSoonPage
      title="Add a recipe"
      icon={<PlusIcon />}
      description="Share a recipe with the RecipeNest community. Write it yourself, or let RecipeNest help turn your notes into a structured recipe."
      planned={[
        'Type a recipe with a guided editor.',
        'Paste recipe text, or structured HTML and JSON.',
        'Photograph a recipe card, handwritten notes or a screenshot.',
        'Import from a website, with the source credited.',
        'Review every detail before publishing. Missing ingredients or steps are never invented.',
      ]}
      note="You’ll need to sign in with Google or GitHub to contribute once accounts are available. Browsing will always stay open to everyone."
      related={[ABOUT_LINK]}
    />
  )
}

export function KitchenPage() {
  return (
    <ComingSoonPage
      title="My Kitchen"
      icon={<PotIcon />}
      description="Your private cooking space: plan meals, build shopping lists, track your pantry and keep your favorite recipes close."
      destinations={KITCHEN_ITEMS.filter((item) => item.to !== PATHS.kitchen)}
      destinationsHeading="Kitchen sections"
      planned={[
        'Everything in My Kitchen stays private to you.',
        'Your kitchen syncs across devices once you sign in.',
        'Guests will be able to keep preferences, and later a shopping list, on their own device.',
      ]}
    />
  )
}

export function PlannerPage() {
  return (
    <ComingSoonPage
      title="Meal planner"
      icon={<CalendarIcon />}
      description="Plan the week ahead, one meal at a time."
      planned={[
        'A weekly calendar with breakfast, lunch, dinner and snacks.',
        'Drag-and-drop scheduling, with keyboard alternatives.',
        'Adjust servings for each planned meal.',
        'Notes for leftovers and meals out.',
        'Random suggestions that respect your dietary and allergen settings.',
        'Turn the week’s plan into a shopping list.',
      ]}
      related={[{ to: PATHS.kitchen, label: 'My Kitchen' }]}
    />
  )
}

export function ShoppingListsPage() {
  return (
    <ComingSoonPage
      title="Shopping lists"
      icon={<ChecklistIcon />}
      description="Grocery lists that add themselves up."
      planned={[
        'Add items yourself, or straight from recipes and meal plans.',
        'Matching ingredients combined, with compatible units added together.',
        'Items grouped by supermarket section.',
        'Check off items as you shop, and edit quantities.',
        'Keep several lists at once.',
      ]}
      related={[{ to: PATHS.kitchen, label: 'My Kitchen' }]}
    />
  )
}

export function PantryPage() {
  return (
    <ComingSoonPage
      title="Pantry"
      icon={<JarIcon />}
      description="Keep track of what’s on hand, and find something to cook with it."
      planned={[
        'Record pantry items and staples.',
        'Find recipes you can cook with what you already have.',
        'Skip pantry staples when building shopping lists.',
      ]}
      note="Your pantry is private and is never shared with other cooks."
      related={[{ to: PATHS.kitchen, label: 'My Kitchen' }]}
    />
  )
}

export function FavoritesPage() {
  return (
    <ComingSoonPage
      title="Favorites"
      icon={<HeartIcon />}
      description="The recipes you love, saved in one place."
      planned={[
        'Save any public recipe as a favorite.',
        'Favorites stay private and sync across your devices.',
        'Add favorites to cookbooks and meal plans.',
      ]}
      related={[{ to: PATHS.kitchen, label: 'My Kitchen' }]}
    />
  )
}

export function AssistantPage() {
  return (
    <ComingSoonPage
      title="AI Chef"
      icon={<ChefHatIcon />}
      description="A friendly kitchen helper for questions while you cook."
      planned={[
        'Ask questions about a recipe and its steps.',
        'Get ingredient substitution ideas.',
        'Find recipe recommendations based on your preferences.',
      ]}
      note="AI suggestions can be wrong. They’ll never be a guarantee of allergen or dietary safety. Always check ingredient labels."
      related={[{ to: PATHS.kitchen, label: 'My Kitchen' }, SAFETY_LINK]}
    />
  )
}

export function AccountPage() {
  return (
    <ComingSoonPage
      title="Profile"
      icon={<UserIcon />}
      description="Your cook profile and private account settings."
      destinations={[
        {
          to: PATHS.preferences,
          label: 'Dietary preferences',
          description: 'Diets, allergens and intolerances',
          icon: <SlidersIcon />,
        },
        {
          to: PATHS.signIn,
          label: 'Sign in',
          description: 'How accounts will work',
          icon: <SignInIcon />,
        },
      ]}
      destinationsHeading="Account sections"
      planned={[
        'A public profile with your display name and shared recipes.',
        'Private settings that only you can see.',
        'Download your data or delete your account at any time.',
      ]}
      note="Your email address will never appear on your profile. RecipeNest won’t store it at all."
    />
  )
}

export function PreferencesPage() {
  return (
    <ComingSoonPage
      title="Dietary preferences"
      icon={<SlidersIcon />}
      description="Tell RecipeNest how you eat, so recipes can be filtered for you."
      planned={[
        'Dietary lifestyles: omnivore, vegetarian, vegan, eggetarian, pescatarian, Jain and flexitarian.',
        'Nutritional preferences such as low-carb, high-protein and low-sodium.',
        'Halal and kosher compatibility, always shown as unverified.',
        'Major and additional allergens, specific subtypes and your own custom exclusions.',
        'Intolerances and sensitivities, plus a dedicated celiac mode.',
        'Metric or US customary measurements.',
      ]}
      note="Guests will be able to keep preferences on their own device. Signed-in cooks will have them synced privately. Your preferences will never appear in links or on your profile."
      related={[{ to: PATHS.account, label: 'Profile' }, SAFETY_LINK]}
    />
  )
}

export function SignInPage() {
  return (
    <ComingSoonPage
      title="Sign in"
      icon={<SignInIcon />}
      description="Accounts aren’t available yet. You’ll be able to browse, search and cook without one."
      planned={[
        'Sign in with your Google or GitHub account. There’s no new password to remember.',
        'An account will let you contribute recipes and sync your kitchen across devices.',
        'RecipeNest won’t ask for or store your email address.',
      ]}
      related={[{ to: PATHS.recipes, label: 'Explore recipes' }, ABOUT_LINK]}
    />
  )
}
