type GetDétailsSolProps = {
  typeDeTerrain: string;
  trackers: 'Oui' | 'Non';
};

export const getDétailsSol = ({ typeDeTerrain, trackers }: GetDétailsSolProps) => ({
  "Type de terrain d'implantation (pièce n°3)": typeDeTerrain,
  'Technologie (Dispositifs de suivi de la course du soleil *)': trackers,
});
