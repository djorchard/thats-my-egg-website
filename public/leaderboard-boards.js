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
  {id: 'playTime', store: 'EggPlaySeconds_v1', name: 'Total Time Played', heading: 'Total Time Played',
    description: 'Total saved play time since the alpha reset.', column: 'Time (h:mm:ss)', duration: true},
  {id: 'income', store: 'EggIncomePerHour_v1', name: 'Income per hour', heading: 'Income per hour',
    description: 'Last recorded Cash earned per hour.', column: 'Cash per hour', currency: true},
];
