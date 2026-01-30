# Design System - ProBook

Documentation du système de design "Refined Craft" de ProBook.

## Vue d'ensemble

Le design system ProBook utilise une approche "Refined Craft" avec :
- **Typographie** : Playfair Display (titres) + DM Sans (corps)
- **Palette** : Gold (chaleur/premium) + Slate (sophistication)
- **Animations** : Transitions subtiles et micro-interactions

## Architecture

```
globals.css
├── @theme inline (Tailwind v4)
│   ├── Palettes de couleurs (gold, slate, navy)
│   ├── Couleurs sémantiques (success, warning, error)
│   ├── Design tokens (radius, shadows, timing)
│   └── Polices (font-display, font-sans)
│
└── Utilitaires CSS
    ├── Animations (@keyframes)
    ├── Classes utilitaires (.glass, .hover-lift, etc.)
    └── Stagger animations pour listes

components/ui/
├── button.tsx    # Boutons avec variants et animations
├── card.tsx      # Cards avec variants (default, elevated, interactive)
├── input.tsx     # Inputs avec icons et states
├── label.tsx     # Labels avec indicateur required
├── textarea.tsx  # Textarea avec hint et error
└── alert.tsx     # Alertes avec icônes intégrées
```

## Fichiers impliqués

| Fichier | Description |
|---------|-------------|
| `app/globals.css` | Tokens de design, animations, utilitaires |
| `app/layout.tsx` | Configuration des polices Google Fonts |
| `components/ui/button.tsx` | Composant Button avec leftIcon/rightIcon |
| `components/ui/card.tsx` | Composant Card avec variants |
| `components/ui/input.tsx` | Composant Input avec sizes et icons |
| `components/ui/label.tsx` | Composant Label avec required |
| `components/ui/textarea.tsx` | Composant Textarea avec hint/error |
| `components/ui/alert.tsx` | Composant Alert avec icônes auto |

## Palette de couleurs

### Gold (Accent principal)
```css
--color-gold-50: #fefdf8;
--color-gold-100: #fdf9e9;
--color-gold-200: #fbf0c8;
--color-gold-300: #f7e49d;
--color-gold-400: #f2d16a;
--color-gold-500: #c9a227;  /* Principal */
--color-gold-600: #b8920f;
--color-gold-700: #9a7a0d;
--color-gold-800: #7d6310;
--color-gold-900: #665113;
--color-gold-950: #3b2d07;
```

### Slate (Neutres)
```css
--color-slate-50: #f8fafc;
--color-slate-100: #f1f5f9;
--color-slate-200: #e2e8f0;
--color-slate-300: #cbd5e1;
--color-slate-400: #94a3b8;
--color-slate-500: #64748b;
--color-slate-600: #475569;
--color-slate-700: #334155;
--color-slate-800: #1e293b;
--color-slate-900: #0f172a;
--color-slate-950: #020617;
```

### Couleurs sémantiques
```css
/* Success */
--color-success-50: #f0fdf4;
--color-success-500: #22c55e;
--color-success-600: #16a34a;

/* Warning */
--color-warning-50: #fffbeb;
--color-warning-500: #f59e0b;
--color-warning-600: #d97706;

/* Error */
--color-error-50: #fef2f2;
--color-error-500: #ef4444;
--color-error-600: #dc2626;
```

## Typographie

```typescript
// app/layout.tsx
import { Playfair_Display, DM_Sans } from 'next/font/google';

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});
```

**Usage:**
- `font-display` : Titres, headings (Playfair Display)
- `font-sans` : Corps de texte (DM Sans)

## Animations

### Keyframes disponibles
```css
@keyframes fadeIn { /* Opacity 0 → 1 */ }
@keyframes fadeInUp { /* Translate + opacity */ }
@keyframes scaleIn { /* Scale 0.95 → 1 */ }
```

### Classes utilitaires
```css
.animate-fade-in      /* Fade in simple */
.animate-fade-in-up   /* Fade avec translation */
.animate-scale-in     /* Scale avec opacity */
```

### Stagger pour listes
```css
.stagger-children > *:nth-child(1) { animation-delay: 0ms; }
.stagger-children > *:nth-child(2) { animation-delay: 50ms; }
/* ... jusqu'à 10 enfants */
```

## Composants UI

### Button

```tsx
import { Button } from '@/components/ui/button';

// Variants
<Button variant="primary">Primaire</Button>
<Button variant="secondary">Secondaire</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Destructif</Button>
<Button variant="success">Succès</Button>

// Avec icônes
<Button leftIcon={<SaveIcon />}>Enregistrer</Button>
<Button rightIcon={<ArrowRightIcon />}>Suivant</Button>

// Loading state
<Button isLoading>Chargement...</Button>
```

### Card

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

// Variants
<Card variant="default">...</Card>
<Card variant="elevated">...</Card>    // Shadow plus prononcée
<Card variant="interactive">...</Card>  // Hover effect
<Card variant="outlined">...</Card>     // Pas de shadow
```

### Input

```tsx
import { Input } from '@/components/ui/input';

// Avec label et hint
<Input
  label="Email"
  placeholder="vous@exemple.com"
  hint="Nous ne partagerons jamais votre email"
/>

// Avec icônes
<Input
  leftIcon={<MailIcon />}
  rightIcon={<CheckIcon />}
/>

// Sizes
<Input inputSize="sm" />
<Input inputSize="md" />  // Par défaut
<Input inputSize="lg" />

// Error state
<Input error errorMessage="Ce champ est requis" />
```

### Alert

```tsx
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

// Variants avec icônes automatiques
<Alert variant="default">Information</Alert>
<Alert variant="success">Succès</Alert>
<Alert variant="warning">Attention</Alert>
<Alert variant="error">Erreur</Alert>

// Sans icône
<Alert showIcon={false}>Message</Alert>
```

### Textarea

```tsx
import { Textarea } from '@/components/ui/textarea';

<Textarea
  placeholder="Votre message..."
  hint="Maximum 500 caractères"
/>

// Error state
<Textarea error hint="Ce champ est requis" />
```

### Label

```tsx
import { Label } from '@/components/ui/label';

<Label htmlFor="email">Email</Label>
<Label htmlFor="name" required>Nom</Label>  // Affiche * rouge
```

## Classes utilitaires

```css
/* Effets visuels */
.glass              /* Effet glassmorphism */
.hover-lift         /* Élévation au hover */
.card-glow          /* Glow doré au hover */

/* Texte */
.text-gradient-gold /* Dégradé doré sur texte */
.line-gold          /* Ligne décorative dorée */

/* Layout */
.shadow-gold        /* Shadow avec teinte dorée */
```

## Conventions d'icônes

Les icônes sont définies en tant que composants SVG locaux (pas de lucide-react) :

```tsx
const SaveIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
  </svg>
);
```

**Pourquoi ?**
- Meilleur contrôle sur le rendu
- Pas de dépendance externe
- Bundle size optimisé

## Tokens de design

```css
/* Radius */
--radius-sm: 0.375rem;
--radius-md: 0.5rem;
--radius-lg: 0.75rem;
--radius-xl: 1rem;
--radius-full: 9999px;

/* Timing */
--duration-fast: 150ms;
--duration-normal: 200ms;
--duration-slow: 300ms;

/* Easing */
--ease-out: cubic-bezier(0, 0, 0.2, 1);
```

## Points d'extension

1. **Nouvelles couleurs** : Ajouter dans `@theme inline` de globals.css
2. **Nouveaux composants** : Suivre le pattern des composants existants
3. **Nouvelles animations** : Ajouter dans la section `@keyframes`

## Maintenance

- Les tokens sont centralisés dans `globals.css`
- Les composants utilisent `cn()` pour la composition de classes
- Préférer les CSS variables pour les valeurs réutilisées
- Tester les changements visuels sur toutes les pages impactées
