# Ezra - MVP V1

Application mobile React Native (Expo) construite a partir de la PRD `Ezra_PRD_v1.0`.

## Ce qui est implemente

- Onboarding sans compte (creation du 1er streak avant toute friction)
- Bibliotheque d'actions predefinies (6 categories, 30+ actions)
- Creation d'action personnalisee (nom max 40 caracteres + emoji)
- Limite stricte de 3 streaks actifs
- Dashboard "Accueil" avec cartes de streaks:
  - compteur actuel
  - best streak
  - indicateur visuel des 7 derniers jours
  - check-in quotidien en un tap
  - archivage
- Regle de cassure automatique: si un jour est manque, le streak repart a 0
- Celebration visuelle apres check-in (et messages milestone)
- Onglet Stats:
  - streaks actifs
  - meilleur record
  - check-ins sur 30 jours
  - taux de completion
  - activite 7 jours
  - top records
- Onglet Parametres:
  - rappels configurables (rappel quotidien + alerte de danger)
  - gestion des streaks archives (restaurer/supprimer)
  - section compte optionnel (placeholder V1)
- Persistance locale offline via AsyncStorage
- Bandeau de rappel cloud affiche au plus 1 fois par 7 jours

## Stack

- Expo + React Native + TypeScript
- AsyncStorage pour le stockage local
- Expo Notifications pour les rappels locaux

## Lancer le projet

1. Installer les dependances:

```powershell
npm.cmd install
```

2. Lancer Expo:

```powershell
npm.cmd run start
```

3. Ouvrir sur simulateur/emulateur ou Expo Go.

## Structure

- `App.tsx`: orchestration globale, tabs, onboarding gate, persistance
- `src/screens/*`: ecrans Onboarding, Home, Stats, Settings
- `src/components/*`: composants UI reutilisables
- `src/utils/streaks.ts`: logique metier (limite, check-in, cassure, stats)
- `src/storage/persist.ts`: stockage local
- `src/services/notifications.ts`: planification des notifications locales

## Notes PRD

- Fonctionne offline pour les fonctions coeur
- Creation de compte cloud (Supabase/Auth) laissee en "bientot" pour une V1 rapide
- Architecture prete a evoluer vers V1.5/V2 (freeze, social, premium)
