export const rankingScope = 'alpha35';

export const boards = [
  {id: 'cash', store: 'EggCashBalance_v1', name: 'Cash', heading: 'Most Cash',
    description: 'Current saved Cash balance.', column: 'Cash', currency: true, required: true},
  {id: 'discoveries', store: 'EggUniqueDiscoveries_v1', name: 'Pet discoveries', heading: 'Most pet discoveries',
    description: 'Each species counts once, across all qualities.', column: 'Species', required: true},
  {id: 'eggsRescued', store: 'EggRescues_v1', name: 'Eggs Rescued', heading: 'Eggs Rescued',
    description: 'Total eggs rescued and brought home.', column: 'Eggs'},
  {id: 'heaviestHatch', store: 'EggHeaviestHatch_v1', name: 'Heaviest Hatch', heading: 'Heaviest Hatch',
    description: 'Your heaviest recorded creature at hatching.', column: 'Weight (kg)', weight: true},
  {id: 'running', store: 'EggRunningXP_v1', name: 'Running', heading: 'Running',
    description: 'Total saved Running XP.', column: 'XP'},
  {id: 'swimming', store: 'EggSwimmingXP_v1', name: 'Swimming', heading: 'Swimming',
    description: 'Total saved Swimming XP.', column: 'XP'},
  {id: 'strength', store: 'EggStrengthXP_v1', name: 'Strength', heading: 'Strength',
    description: 'Total saved Strength XP.', column: 'XP'},
  {id: 'stealth', store: 'EggStealthXP_v1', name: 'Stealth', heading: 'Stealth',
    description: 'Total saved Stealth XP.', column: 'XP'},
  {id: 'playerLevel', store: 'EggPlayerLevel_v1', name: 'Player Level', heading: 'Player Level',
    description: 'Your overall level in the game.', column: 'Level'},
  {id: 'income', store: 'EggIncomePerHour_v1', name: 'Income per hour', heading: 'Income per hour',
    description: 'Last recorded Cash earned per hour.', column: 'Cash per hour', currency: true},
];
