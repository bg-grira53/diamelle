# Spécifications en Français - Système de Gestion de Bijouterie

## Table des Matières
1. [Traduction Complète de l'Interface](#traduction-complète-de-linterface)
2. [Gestion des Prix Globaux](#gestion-des-prix-globaux)
3. [Gestion des Marges](#gestion-des-marges)
4. [Champs des Pierres Précieuses](#champs-des-pierres-précieuses)
5. [Champs des Matériaux (Or)](#champs-des-matériaux-or)
6. [Messages d'Alerte](#messages-dalerte)
7. [Écrans Principaux](#écrans-principaux)

---

## Traduction Complète de l'Interface

### Menu Principal
```typescript
export const MENU_ITEMS = {
  dashboard: 'Tableau de bord',
  production: 'Production',
  inventory: 'Inventaire',
  materials: 'Matériaux',
  stones: 'Pierres',
  suppliers: 'Fournisseurs',
  sales: 'Ventes',
  customers: 'Clients',
  invoices: 'Factures',
  reports: 'Rapports',
  settings: 'Paramètres',
  users: 'Utilisateurs',
  pricing: 'Gestion des Prix',
  margins: 'Gestion des Marges'
};
```

### Rôles Utilisateurs
```typescript
export const USER_ROLES = {
  admin: 'Administrateur',
  manager: 'Gérant',
  designer: 'Designer',
  craftsman: 'Artisan',
  stone_setter: 'Sertisseur',
  polisher: 'Polisseur',
  sales: 'Vendeur',
  accountant: 'Comptable'
};
```

### Statuts de Production
```typescript
export const PRODUCTION_STATUS = {
  pending: 'En attente',
  in_design: 'En conception',
  in_production: 'En fabrication',
  in_setting: 'En sertissage',
  in_polishing: 'En polissage',
  completed: 'Terminé',
  cancelled: 'Annulé'
};
```

### Phases de Production
```typescript
export const PRODUCTION_PHASES = {
  design: 'Conception',
  creation: 'Création',
  stone_setting: 'Sertissage',
  polishing: 'Polissage'
};
```

### Priorités
```typescript
export const PRIORITIES = {
  low: 'Basse',
  normal: 'Normale',
  high: 'Haute',
  urgent: 'Urgente'
};
```

### Actions Communes
```typescript
export const COMMON_ACTIONS = {
  add: 'Ajouter',
  edit: 'Modifier',
  delete: 'Supprimer',
  save: 'Enregistrer',
  cancel: 'Annuler',
  search: 'Rechercher',
  filter: 'Filtrer',
  export: 'Exporter',
  print: 'Imprimer',
  upload: 'Télécharger',
  download: 'Télécharger',
  view: 'Voir',
  approve: 'Approuver',
  reject: 'Rejeter',
  submit: 'Soumettre',
  confirm: 'Confirmer',
  back: 'Retour',
  next: 'Suivant',
  previous: 'Précédent',
  close: 'Fermer'
};
```

---

## Gestion des Prix Globaux

### Interface de Configuration des Prix

#### Prix des Matériaux (Or)
```typescript
export interface MaterialPricingForm {
  materialType: {
    label: 'Type de Matériau',
    options: {
      gold: 'Or',
      silver: 'Argent',
      platinum: 'Platine'
    }
  },
  purity: {
    label: 'Pureté',
    placeholder: 'Ex: 18k, 24k, 925'
  },
  color: {
    label: 'Couleur (Or uniquement)',
    options: {
      yellow: 'Jaune',
      white: 'Blanc',
      rose: 'Rose',
      green: 'Vert'
    }
  },
  pricePerGram: {
    label: 'Prix par Gramme (TND)',
    placeholder: 'Entrer le prix'
  }
}

// Exemple de formulaire
const materialPricingFields = [
  {
    name: 'materialType',
    label: 'Type de Matériau',
    type: 'select',
    required: true,
    options: [
      { value: 'gold', label: 'Or' },
      { value: 'silver', label: 'Argent' },
      { value: 'platinum', label: 'Platine' }
    ]
  },
  {
    name: 'purity',
    label: 'Pureté',
    type: 'select',
    required: true,
    options: [
      { value: '18k', label: '18 Carats' },
      { value: '21k', label: '21 Carats' },
      { value: '24k', label: '24 Carats' },
      { value: '925', label: '925 (Argent)' }
    ]
  },
  {
    name: 'color',
    label: 'Couleur',
    type: 'select',
    required: false,
    visibleWhen: 'materialType === gold',
    options: [
      { value: 'yellow', label: 'Or Jaune' },
      { value: 'white', label: 'Or Blanc' },
      { value: 'rose', label: 'Or Rose' },
      { value: 'green', label: 'Or Vert' }
    ]
  },
  {
    name: 'pricePerGram',
    label: 'Prix par Gramme (TND)',
    type: 'number',
    required: true,
    min: 0,
    step: 0.001,
    suffix: 'TND/g'
  }
];
```

#### Prix des Pierres
```typescript
export interface StonePricingForm {
  categorie: {
    label: 'Catégorie',
    options: {
      diamond: 'Diamant',
      emerald: 'Émeraude',
      ruby: 'Rubis',
      sapphire: 'Saphir',
      other: 'Autre'
    }
  },
  palier: {
    label: 'Palier',
    placeholder: 'Sélectionner un palier'
  },
  clarte: {
    label: 'Clarté',
    options: [
      'FL - Sans défaut',
      'IF - Pur à la loupe',
      'VVS1 - Très très légèrement inclus',
      'VVS2 - Très très légèrement inclus',
      'VS1 - Très légèrement inclus',
      'VS2 - Très légèrement inclus',
      'SI1 - Légèrement inclus',
      'SI2 - Légèrement inclus',
      'I1 - Inclus',
      'I2 - Inclus',
      'I3 - Inclus'
    ]
  },
  couleur: {
    label: 'Couleur',
    description: 'Pour les diamants',
    options: [
      'D - Incolore exceptionnel',
      'E - Incolore exceptionnel',
      'F - Incolore exceptionnel',
      'G - Incolore',
      'H - Incolore',
      'I - Presque incolore',
      'J - Presque incolore',
      'K - Légèrement teinté',
      'L - Légèrement teinté',
      'M - Légèrement teinté',
      'N - Très légèrement teinté'
    ]
  },
  coupe: {
    label: 'Coupe',
    options: {
      excellent: 'Excellente',
      very_good: 'Très Bonne',
      good: 'Bonne',
      fair: 'Acceptable',
      poor: 'Médiocre'
    }
  },
  forme: {
    label: 'Forme',
    options: {
      round: 'Rond',
      princess: 'Princesse',
      emerald: 'Émeraude',
      cushion: 'Coussin',
      oval: 'Ovale',
      pear: 'Poire',
      marquise: 'Marquise',
      radiant: 'Radiant',
      asscher: 'Asscher',
      heart: 'Cœur'
    }
  },
  priceRange: {
    minCarat: {
      label: 'Poids Minimum (Carats)',
      placeholder: '0.00'
    },
    maxCarat: {
      label: 'Poids Maximum (Carats)',
      placeholder: '5.00'
    }
  },
  pricePerCarat: {
    label: 'Prix par Carat (TND)',
    placeholder: 'Entrer le prix'
  }
}
```

### Messages de Confirmation de Mise à Jour des Prix
```typescript
export const PRICE_UPDATE_MESSAGES = {
  confirm: {
    title: 'Confirmer la Mise à Jour des Prix',
    message: 'Cette action mettra à jour les prix de tous les articles concernés. Voulez-vous continuer?',
    affectedProducts: 'Produits affectés: {{count}}',
    estimatedChange: 'Changement estimé: {{percentage}}%',
    buttons: {
      confirm: 'Oui, Mettre à Jour',
      cancel: 'Annuler'
    }
  },
  success: {
    title: 'Prix Mis à Jour avec Succès',
    message: '{{count}} produit(s) ont été mis à jour',
    viewReport: 'Voir le Rapport Détaillé'
  },
  inProgress: {
    title: 'Mise à Jour en Cours...',
    message: 'Veuillez patienter pendant la mise à jour des prix',
    progress: 'Progression: {{current}}/{{total}}'
  }
};
```

---

## Gestion des Marges

### Configuration des Marges
```typescript
export interface MarginSettings {
  global: {
    minimumMargin: {
      label: 'Marge Minimale Globale (%)',
      description: 'Marge minimale autorisée pour toutes les ventes',
      default: 25
    },
    recommendedMargin: {
      label: 'Marge Recommandée (%)',
      description: 'Marge suggérée pour les ventes standard',
      default: 40
    }
  },
  byCategory: {
    label: 'Marges par Catégorie',
    fields: {
      categoryName: 'Catégorie',
      minimumMargin: 'Marge Minimale (%)',
      recommendedMargin: 'Marge Recommandée (%)'
    }
  }
}
```

### Alertes de Marge
```typescript
export const MARGIN_ALERTS = {
  belowMinimum: {
    title: '⚠️ Attention! Marge Inférieure à la Marge Minimale',
    message: 'La marge proposée est inférieure à la marge minimale autorisée.',
    details: {
      proposedMargin: 'Marge Proposée',
      minimumMargin: 'Marge Minimale Requise',
      difference: 'Différence',
      costPrice: 'Prix de Revient',
      sellingPrice: 'Prix de Vente Proposé',
      minimumSellingPrice: 'Prix de Vente Minimum Requis'
    },
    actions: {
      adjustPrice: 'Ajuster le Prix',
      requestApproval: 'Demander une Approbation',
      cancel: 'Annuler'
    }
  },
  approvalRequest: {
    title: 'Demande d\'Approbation de Marge',
    fields: {
      reason: {
        label: 'Raison de l\'Exception',
        placeholder: 'Expliquez pourquoi cette marge inférieure est nécessaire...',
        required: true
      },
      customerContext: {
        label: 'Contexte Client',
        placeholder: 'Client fidèle, commande importante, etc.'
      }
    },
    submit: 'Envoyer la Demande'
  },
  pendingApproval: {
    status: 'En Attente d\'Approbation',
    message: 'Cette vente nécessite l\'approbation d\'un gérant',
    waitingFor: 'En attente de: {{managerName}}'
  }
};
```

### Interface d'Approbation pour Gérant
```typescript
export const MANAGER_APPROVAL_INTERFACE = {
  title: 'Demandes d\'Approbation de Marge',
  list: {
    columns: {
      orderNumber: 'N° Commande',
      salesPerson: 'Vendeur',
      customer: 'Client',
      product: 'Produit',
      proposedMargin: 'Marge Proposée',
      minimumMargin: 'Marge Minimale',
      difference: 'Écart',
      reason: 'Raison',
      date: 'Date'
    }
  },
  details: {
    title: 'Détails de la Demande',
    sections: {
      orderInfo: 'Informations de Commande',
      marginAnalysis: 'Analyse de Marge',
      salesPersonReason: 'Raison du Vendeur',
      customerHistory: 'Historique Client'
    },
    actions: {
      approve: 'Approuver',
      reject: 'Rejeter',
      requestMoreInfo: 'Demander Plus d\'Informations'
    }
  },
  approvalForm: {
    reason: {
      label: 'Raison de l\'Approbation',
      placeholder: 'Expliquez pourquoi vous approuvez cette exception...'
    },
    conditions: {
      label: 'Conditions',
      placeholder: 'Ex: Approuvé pour cette fois uniquement, client fidèle, etc.'
    }
  },
  rejectionForm: {
    reason: {
      label: 'Raison du Rejet',
      placeholder: 'Expliquez pourquoi vous rejetez cette demande...',
      required: true
    },
    suggestedPrice: {
      label: 'Prix de Vente Suggéré (TND)',
      placeholder: 'Suggérer un prix alternatif'
    }
  }
};
```

---

## Champs des Pierres Précieuses

### Formulaire Complet d'Ajout de Pierre
```typescript
export const STONE_FORM_FIELDS = {
  categorie: {
    label: 'Catégorie',
    type: 'select',
    required: true,
    options: [
      { value: 'diamond', label: 'Diamant' },
      { value: 'emerald', label: 'Émeraude' },
      { value: 'ruby', label: 'Rubis' },
      { value: 'sapphire', label: 'Saphir' },
      { value: 'other', label: 'Autre' }
    ],
    helpText: 'Sélectionner la catégorie de la pierre'
  },
  
  designation: {
    label: 'Désignation',
    type: 'text',
    required: true,
    placeholder: 'Ex: Diamant rond brillant',
    helpText: 'Nom ou description spécifique de la pierre'
  },
  
  forme: {
    label: 'Forme',
    type: 'select',
    required: true,
    options: [
      { value: 'round', label: 'Rond' },
      { value: 'princess', label: 'Princesse' },
      { value: 'emerald', label: 'Émeraude' },
      { value: 'cushion', label: 'Coussin' },
      { value: 'oval', label: 'Ovale' },
      { value: 'pear', label: 'Poire' },
      { value: 'marquise', label: 'Marquise' },
      { value: 'radiant', label: 'Radiant' },
      { value: 'asscher', label: 'Asscher' },
      { value: 'heart', label: 'Cœur' }
    ]
  },
  
  type: {
    label: 'Type',
    type: 'select',
    required: true,
    options: [
      { value: 'natural', label: 'Naturel' },
      { value: 'synthetic', label: 'Synthétique' },
      { value: 'lab_grown', label: 'Créé en Laboratoire' }
    ]
  },
  
  palier: {
    label: 'Palier',
    type: 'select',
    required: true,
    options: [
      { value: 'premium', label: 'Premium' },
      { value: 'standard', label: 'Standard' },
      { value: 'economy', label: 'Économique' }
    ],
    helpText: 'Niveau de qualité/prix de la pierre'
  },
  
  couleur: {
    label: 'Couleur',
    type: 'select',
    required: true,
    conditional: {
      show: 'categorie === "diamond"'
    },
    options: [
      { value: 'D', label: 'D - Incolore exceptionnel' },
      { value: 'E', label: 'E - Incolore exceptionnel' },
      { value: 'F', label: 'F - Incolore exceptionnel' },
      { value: 'G', label: 'G - Incolore' },
      { value: 'H', label: 'H - Incolore' },
      { value: 'I', label: 'I - Presque incolore' },
      { value: 'J', label: 'J - Presque incolore' },
      { value: 'K', label: 'K - Légèrement teinté' },
      { value: 'L', label: 'L - Légèrement teinté' },
      { value: 'M', label: 'M - Légèrement teinté' },
      { value: 'N', label: 'N - Très légèrement teinté' }
    ],
    helpText: 'Échelle de couleur pour diamants (D étant le meilleur)'
  },
  
  poids: {
    label: 'Poids',
    type: 'number',
    required: true,
    min: 0.01,
    step: 0.01,
    suffix: 'carats',
    placeholder: '0.00',
    helpText: 'Poids total en carats'
  },
  
  prixParCarat: {
    label: 'Prix par Carat',
    type: 'number',
    required: true,
    min: 0,
    step: 0.01,
    suffix: 'TND',
    placeholder: '0.00',
    helpText: 'Prix unitaire par carat (sera calculé automatiquement si configuration globale existe)'
  },
  
  qualite: {
    label: 'Qualité',
    type: 'select',
    required: true,
    options: [
      { value: 'excellent', label: 'Excellente' },
      { value: 'very_good', label: 'Très Bonne' },
      { value: 'good', label: 'Bonne' },
      { value: 'fair', label: 'Acceptable' },
      { value: 'poor', label: 'Médiocre' }
    ]
  },
  
  clarte: {
    label: 'Clarté',
    type: 'select',
    required: true,
    options: [
      { value: 'FL', label: 'FL - Sans défaut (Flawless)' },
      { value: 'IF', label: 'IF - Pur à la loupe (Internally Flawless)' },
      { value: 'VVS1', label: 'VVS1 - Très très légèrement inclus' },
      { value: 'VVS2', label: 'VVS2 - Très très légèrement inclus' },
      { value: 'VS1', label: 'VS1 - Très légèrement inclus' },
      { value: 'VS2', label: 'VS2 - Très légèrement inclus' },
      { value: 'SI1', label: 'SI1 - Légèrement inclus' },
      { value: 'SI2', label: 'SI2 - Légèrement inclus' },
      { value: 'I1', label: 'I1 - Inclus (Piqué 1)' },
      { value: 'I2', label: 'I2 - Inclus (Piqué 2)' },
      { value: 'I3', label: 'I3 - Inclus (Piqué 3)' }
    ],
    helpText: 'Niveau de pureté de la pierre'
  },
  
  coupe: {
    label: 'Coupe',
    type: 'select',
    required: true,
    options: [
      { value: 'excellent', label: 'Excellente' },
      { value: 'very_good', label: 'Très Bonne' },
      { value: 'good', label: 'Bonne' },
      { value: 'fair', label: 'Acceptable' },
      { value: 'poor', label: 'Médiocre' }
    ],
    helpText: 'Qualité de la taille de la pierre'
  },
  
  total: {
    label: 'Total',
    type: 'number',
    disabled: true,
    calculated: true,
    formula: 'poids × prixParCarat',
    suffix: 'TND',
    helpText: 'Valeur totale calculée automatiquement'
  },
  
  numCertificat: {
    label: 'Numéro de Certificat',
    type: 'text',
    required: false,
    placeholder: 'Ex: GIA-1234567890',
    helpText: 'Numéro de certificat (GIA, IGI, HRD, etc.)'
  },
  
  certificationFile: {
    label: 'Fichier de Certification',
    type: 'file',
    required: false,
    accept: 'application/pdf,image/*',
    helpText: 'Télécharger le certificat (PDF ou image)'
  },
  
  fournisseur: {
    label: 'Fournisseur',
    type: 'autocomplete',
    required: true,
    searchEndpoint: '/api/fournisseurs/search',
    displayField: 'name',
    helpText: 'Rechercher et sélectionner un fournisseur'
  },
  
  notes: {
    label: 'Notes',
    type: 'textarea',
    required: false,
    rows: 3,
    placeholder: 'Notes additionnelles sur la pierre...',
    maxLength: 500
  }
};
```

### Affichage des Pierres dans l'Inventaire
```typescript
export const STONE_DISPLAY_COLUMNS = [
  {
    field: 'categorie',
    header: 'Catégorie',
    sortable: true,
    filterable: true
  },
  {
    field: 'designation',
    header: 'Désignation',
    sortable: true,
    filterable: true
  },
  {
    field: 'forme',
    header: 'Forme',
    sortable: true
  },
  {
    field: 'poids',
    header: 'Poids (ct)',
    sortable: true,
    align: 'right',
    format: (value) => `${value.toFixed(2)} ct`
  },
  {
    field: 'couleur',
    header: 'Couleur',
    sortable: true
  },
  {
    field: 'clarte',
    header: 'Clarté',
    sortable: true
  },
  {
    field: 'coupe',
    header: 'Coupe',
    sortable: true
  },
  {
    field: 'prixParCarat',
    header: 'Prix/Carat',
    sortable: true,
    align: 'right',
    format: (value) => `${value.toFixed(3)} TND`
  },
  {
    field: 'total',
    header: 'Total',
    sortable: true,
    align: 'right',
    format: (value) => `${value.toFixed(3)} TND`
  },
  {
    field: 'availableCarats',
    header: 'Disponible',
    sortable: true,
    align: 'right',
    format: (value) => `${value.toFixed(2)} ct`
  },
  {
    field: 'fournisseur',
    header: 'Fournisseur',
    sortable: true
  },
  {
    field: 'numCertificat',
    header: 'N° Certificat',
    sortable: false
  }
];
```

---

## Champs des Matériaux (Or)

### Formulaire d'Ajout de Matériau
```typescript
export const MATERIAL_FORM_FIELDS = {
  materialType: {
    label: 'Type de Matériau',
    type: 'select',
    required: true,
    options: [
      { value: 'gold', label: 'Or' },
      { value: 'silver', label: 'Argent' },
      { value: 'platinum', label: 'Platine' },
      { value: 'other', label: 'Autre' }
    ]
  },
  
  purity: {
    label: 'Pureté',
    type: 'select',
    required: true,
    conditional: {
      gold: [
        { value: '9k', label: '9 Carats (375)' },
        { value: '14k', label: '14 Carats (585)' },
        { value: '18k', label: '18 Carats (750)' },
        { value: '21k', label: '21 Carats (875)' },
        { value: '22k', label: '22 Carats (916)' },
        { value: '24k', label: '24 Carats (999)' }
      ],
      silver: [
        { value: '800', label: '800 (80%)' },
        { value: '925', label: '925 (Sterling)' },
        { value: '950', label: '950 (Britannia)' },
        { value: '999', label: '999 (Pur)' }
      ],
      platinum: [
        { value: '850', label: '850' },
        { value: '900', label: '900' },
        { value: '950', label: '950' },
        { value: '999', label: '999 (Pur)' }
      ]
    },
    helpText: 'Sélectionner la pureté du métal'
  },
  
  color: {
    label: 'Couleur',
    type: 'select',
    required: true,
    conditional: {
      show: 'materialType === "gold"'
    },
    options: [
      { value: 'yellow', label: 'Or Jaune', icon: '🟡' },
      { value: 'white', label: 'Or Blanc', icon: '⚪' },
      { value: 'rose', label: 'Or Rose', icon: '🌸' },
      { value: 'green', label: 'Or Vert', icon: '🟢' }
    ],
    helpText: 'Couleur de l\'or (uniquement pour l\'or)'
  },
  
  quantity: {
    label: 'Quantité',
    type: 'number',
    required: true,
    min: 0.001,
    step: 0.001,
    suffix: 'grammes',
    placeholder: '0.000',
    helpText: 'Quantité totale en grammes'
  },
  
  costPerGram: {
    label: 'Coût par Gramme',
    type: 'number',
    required: true,
    min: 0,
    step: 0.001,
    suffix: 'TND',
    placeholder: '0.000',
    helpText: 'Prix par gramme (sera calculé automatiquement si configuration globale existe)',
    autoCalculated: true
  },
  
  totalCost: {
    label: 'Coût Total',
    type: 'number',
    disabled: true,
    calculated: true,
    formula: 'quantity × costPerGram',
    suffix: 'TND',
    format: (value) => `${value.toFixed(3)} TND`
  },
  
  supplier: {
    label: 'Fournisseur',
    type: 'autocomplete',
    required: true,
    searchEndpoint: '/api/fournisseurs/search',
    displayField: 'name'
  },
  
  purchaseDate: {
    label: 'Date d\'Achat',
    type: 'date',
    required: true,
    max: 'today'
  },
  
  invoiceNumber: {
    label: 'Numéro de Facture',
    type: 'text',
    required: false,
    placeholder: 'Ex: FACT-2025-001'
  },
  
  notes: {
    label: 'Notes',
    type: 'textarea',
    required: false,
    rows: 3,
    maxLength: 500,
    placeholder: 'Notes additionnelles...'
  }
};
```

---

## Messages d'Alerte

### Alertes de Prix
```typescript
export const PRICE_ALERTS = {
  priceChanged: {
    title: '✓ Prix Mis à Jour',
    message: 'Le prix de {{itemName}} a été mis à jour de {{oldPrice}} TND à {{newPrice}} TND',
    severity: 'success'
  },
  
  globalPriceUpdate: {
    title: '⚠️ Mise à Jour Globale des Prix',
    message: 'Une mise à jour des prix globaux affectera {{count}} produit(s). Cette action est irréversible.',
    severity: 'warning',
    confirmText: 'Confirmer la Mise à Jour'
  },
  
  priceIncreased: {
    title: '📈 Augmentation de Prix',
    message: 'Le prix de {{materialType}} a augmenté de {{percentage}}%',
    severity: 'info',
    action: 'Voir les Produits Affectés'
  },
  
  priceDecreased: {
    title: '📉 Réduction de Prix',
    message: 'Le prix de {{materialType}} a diminué de {{percentage}}%',
    severity: 'info',
    action: 'Voir les Produits Affectés'
  }
};
```

### Alertes de Marge
```typescript
export const MARGIN_ALERT_MESSAGES = {
  belowMinimum: {
    title: '⚠️ Marge Inférieure au Minimum',
    message: 'La marge de {{margin}}% est inférieure à la marge minimale requise de {{minimumMargin}}%',
    severity: 'error',
    blocksAction: true
  },
  
  closeToMinimum: {
    title: '⚡ Marge Proche du Minimum',
    message: 'Attention: La marge de {{margin}}% est proche de la marge minimale de {{minimumMargin}}%',
    severity: 'warning',
    blocksAction: false
  },
  
  belowRecommended: {
    title: 'ℹ️ Marge Inférieure à la Recommandation',
    message: 'La marge de {{margin}}% est inférieure à la marge recommandée de {{recommendedMargin}}%',
    severity: 'info',
    blocksAction: false
  },
  
  approvalNeeded: {
    title: '✋ Approbation Requise',
    message: 'Cette vente nécessite l\'approbation d\'un gérant',
    severity: 'warning',
    action: 'Demander l\'Approbation'
  },
  
  approved: {
    title: '✓ Marge Approuvée',
    message: 'La marge exceptionnelle a été approuvée par {{managerName}}',
    severity: 'success'
  },
  
  rejected: {
    title: '✗ Marge Rejetée',
    message: 'La demande d\'exception a été rejetée. Prix minimum suggéré: {{suggestedPrice}} TND',
    severity: 'error'
  }
};
```

### Alertes d'Inventaire
```typescript
export const INVENTORY_ALERTS = {
  lowStock: {
    title: '⚠️ Stock Faible',
    message: 'Le stock de {{itemName}} est faible: {{quantity}} {{unit}} restant(s)',
    severity: 'warning',
    action: 'Commander'
  },
  
  outOfStock: {
    title: '🚫 Rupture de Stock',
    message: '{{itemName}} est en rupture de stock',
    severity: 'error',
    action: 'Commander Immédiatement'
  },
  
  insufficientStock: {
    title: '❌ Stock Insuffisant',
    message: 'Stock insuffisant pour cette commande. Disponible: {{available}} {{unit}}, Requis: {{required}} {{unit}}',
    severity: 'error',
    blocksAction: true
  }
};
```

---

## Écrans Principaux

### Écran de Gestion des Prix Globaux
```typescript
export const GLOBAL_PRICING_SCREEN = {
  title: 'Gestion des Prix Globaux',
  tabs: [
    {
      id: 'materials',
      label: 'Prix des Matériaux',
      icon: 'gold_bars'
    },
    {
      id: 'stones',
      label: 'Prix des Pierres',
      icon: 'diamond'
    },
    {
      id: 'history',
      label: 'Historique des Prix',
      icon: 'history'
    }
  ],
  
  materialsTab: {
    title: 'Configuration des Prix des Matériaux',
    description: 'Définir les prix de référence pour les métaux précieux',
    addButton: 'Ajouter un Prix de Matériau',
    
    table: {
      columns: [
        { field: 'materialType', header: 'Type' },
        { field: 'purity', header: 'Pureté' },
        { field: 'color', header: 'Couleur' },
        { field: 'pricePerGram', header: 'Prix/Gramme (TND)' },
        { field: 'lastUpdated', header: 'Dernière MAJ' },
        { field: 'updatedBy', header: 'Modifié Par' },
        { field: 'actions', header: 'Actions' }
      ],
      actions: {
        edit: 'Modifier',
        history: 'Voir l\'Historique',
        applyToProducts: 'Appliquer aux Produits'
      }
    }
  },
  
  stonesTab: {
    title: 'Configuration des Prix des Pierres',
    description: 'Définir les prix de référence pour les pierres précieuses',
    addButton: 'Ajouter un Prix de Pierre',
    
    filters: {
      categorie: 'Catégorie',
      palier: 'Palier',
      clarte: 'Clarté',
      couleur: 'Couleur',
      coupe: 'Coupe'
    },
    
    table: {
      columns: [
        { field: 'categorie', header: 'Catégorie' },
        { field: 'palier', header: 'Palier' },
        { field: 'clarte', header: 'Clarté' },
        { field: 'couleur', header: 'Couleur' },
        { field: 'coupe', header: 'Coupe' },
        { field: 'caratRange', header: 'Intervalle (ct)' },
        { field: 'pricePerCarat', header: 'Prix/Carat (TND)' },
        { field: 'lastUpdated', header: 'Dernière MAJ' },
        { field: 'actions', header: 'Actions' }
      ]
    }
  },
  
  historyTab: {
    title: 'Historique des Changements de Prix',
    filters: {
      dateRange: 'Période',
      type: 'Type (Matériau/Pierre)',
      changeType: 'Type de Changement'
    },
    
    table: {
      columns: [
        { field: 'date', header: 'Date' },
        { field: 'type', header: 'Type' },
        { field: 'item', header: 'Article' },
        { field: 'oldPrice', header: 'Ancien Prix' },
        { field: 'newPrice', header: 'Nouveau Prix' },
        { field: 'change', header: 'Changement (%)' },
        { field: 'affectedProducts', header: 'Produits Affectés' },
        { field: 'updatedBy', header: 'Modifié Par' },
        { field: 'reason', header: 'Raison' }
      ]
    },
    
    exportButton: 'Exporter l\'Historique'
  }
};
```

### Écran de Vente avec Validation de Marge
```typescript
export const SALES_SCREEN_WITH_MARGIN = {
  title: 'Nouvelle Vente',
  
  customerSection: {
    title: 'Informations Client',
    fields: ['customer', 'phone', 'email']
  },
  
  productsSection: {
    title: 'Produits',
    addProductButton: 'Ajouter un Produit',
    
    productRow: {
      fields: {
        product: 'Produit',
        quantity: 'Quantité',
        costPrice: 'Prix de Revient',
        sellingPrice: 'Prix de Vente',
        margin: 'Marge (%)',
        total: 'Total'
      },
      
      marginIndicator: {
        excellent: {
          color: 'green',
          icon: '✓',
          label: 'Excellente Marge',
          condition: 'margin >= recommendedMargin + 10'
        },
        good: {
          color: 'blue',
          icon: '✓',
          label: 'Bonne Marge',
          condition: 'margin >= recommendedMargin'
        },
        acceptable: {
          color: 'orange',
          icon: '⚡',
          label: 'Marge Acceptable',
          condition: 'margin >= minimumMargin'
        },
        belowMinimum: {
          color: 'red',
          icon: '⚠️',
          label: 'Marge Insuffisante',
          condition: 'margin < minimumMargin',
          blocksAction: true
        }
      },
      
      marginTooltip: {
        template: `
          <div class="margin-tooltip">
            <p><strong>Marge:</strong> {{margin}}%</p>
            <p><strong>Marge Minimale:</strong> {{minimumMargin}}%</p>
            <p><strong>Marge Recommandée:</strong> {{recommendedMargin}}%</p>
            <p><strong>Prix de Revient:</strong> {{costPrice}} TND</p>
            <p><strong>Prix Minimum:</strong> {{minimumPrice}} TND</p>
          </div>
        `
      }
    }
  },
  
  summarySection: {
    title: 'Résumé',
    fields: {
      subtotal: 'Sous-Total',
      discount: 'Remise',
      tva: 'TVA (19%)',
      timbreFiscal: 'Timbre Fiscal',
      total: 'Total TTC',
      overallMargin: 'Marge Globale'
    }
  },
  
  actions: {
    save: 'Enregistrer',
    saveAndInvoice: 'Enregistrer et Facturer',
    requestApproval: 'Demander une Approbation',
    cancel: 'Annuler'
  }
};
```

---

## Constantes et Énumérations

```typescript
// Catégories de Pierres
export enum StoneCategory {
  DIAMOND = 'diamond',
  EMERALD = 'emerald',
  RUBY = 'ruby',
  SAPPHIRE = 'sapphire',
  OTHER = 'other'
}

export const STONE_CATEGORY_LABELS = {
  [StoneCategory.DIAMOND]: 'Diamant',
  [StoneCategory.EMERALD]: 'Émeraude',
  [StoneCategory.RUBY]: 'Rubis',
  [StoneCategory.SAPPHIRE]: 'Saphir',
  [StoneCategory.OTHER]: 'Autre'
};

// Couleurs pour Diamants
export enum DiamondColor {
  D = 'D',
  E = 'E',
  F = 'F',
  G = 'G',
  H = 'H',
  I = 'I',
  J = 'J',
  K = 'K',
  L = 'L',
  M = 'M',
  N = 'N'
}

export const DIAMOND_COLOR_LABELS = {
  [DiamondColor.D]: 'D - Incolore exceptionnel',
  [DiamondColor.E]: 'E - Incolore exceptionnel',
  [DiamondColor.F]: 'F - Incolore exceptionnel',
  [DiamondColor.G]: 'G - Incolore',
  [DiamondColor.H]: 'H - Incolore',
  [DiamondColor.I]: 'I - Presque incolore',
  [DiamondColor.J]: 'J - Presque incolore',
  [DiamondColor.K]: 'K - Légèrement teinté',
  [DiamondColor.L]: 'L - Légèrement teinté',
  [DiamondColor.M]: 'M - Légèrement teinté',
  [DiamondColor.N]: 'N - Très légèrement teinté'
};

// Clarté
export enum Clarity {
  FL = 'FL',
  IF = 'IF',
  VVS1 = 'VVS1',
  VVS2 = 'VVS2',
  VS1 = 'VS1',
  VS2 = 'VS2',
  SI1 = 'SI1',
  SI2 = 'SI2',
  I1 = 'I1',
  I2 = 'I2',
  I3 = 'I3'
}

export const CLARITY_LABELS = {
  [Clarity.FL]: 'FL - Sans défaut',
  [Clarity.IF]: 'IF - Pur à la loupe',
  [Clarity.VVS1]: 'VVS1 - Très très légèrement inclus',
  [Clarity.VVS2]: 'VVS2 - Très très légèrement inclus',
  [Clarity.VS1]: 'VS1 - Très légèrement inclus',
  [Clarity.VS2]: 'VS2 - Très légèrement inclus',
  [Clarity.SI1]: 'SI1 - Légèrement inclus',
  [Clarity.SI2]: 'SI2 - Légèrement inclus',
  [Clarity.I1]: 'I1 - Inclus (Piqué 1)',
  [Clarity.I2]: 'I2 - Inclus (Piqué 2)',
  [Clarity.I3]: 'I3 - Inclus (Piqué 3)'
};

// Coupe
export enum Cut {
  EXCELLENT = 'excellent',
  VERY_GOOD = 'very_good',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor'
}

export const CUT_LABELS = {
  [Cut.EXCELLENT]: 'Excellente',
  [Cut.VERY_GOOD]: 'Très Bonne',
  [Cut.GOOD]: 'Bonne',
  [Cut.FAIR]: 'Acceptable',
  [Cut.POOR]: 'Médiocre'
};

// Formes de Pierres
export enum StoneShape {
  ROUND = 'round',
  PRINCESS = 'princess',
  EMERALD = 'emerald',
  CUSHION = 'cushion',
  OVAL = 'oval',
  PEAR = 'pear',
  MARQUISE = 'marquise',
  RADIANT = 'radiant',
  ASSCHER = 'asscher',
  HEART = 'heart'
}

export const STONE_SHAPE_LABELS = {
  [StoneShape.ROUND]: 'Rond',
  [StoneShape.PRINCESS]: 'Princesse',
  [StoneShape.EMERALD]: 'Émeraude',
  [StoneShape.CUSHION]: 'Coussin',
  [StoneShape.OVAL]: 'Ovale',
  [StoneShape.PEAR]: 'Poire',
  [StoneShape.MARQUISE]: 'Marquise',
  [StoneShape.RADIANT]: 'Radiant',
  [StoneShape.ASSCHER]: 'Asscher',
  [StoneShape.HEART]: 'Cœur'
};

// Couleurs d'Or
export enum GoldColor {
  YELLOW = 'yellow',
  WHITE = 'white',
  ROSE = 'rose',
  GREEN = 'green'
}

export const GOLD_COLOR_LABELS = {
  [GoldColor.YELLOW]: 'Or Jaune',
  [GoldColor.WHITE]: 'Or Blanc',
  [GoldColor.ROSE]: 'Or Rose',
  [GoldColor.GREEN]: 'Or Vert'
};
```

---

Cette spécification complète fournit tous les éléments nécessaires pour implémenter l'interface en français avec la gestion des prix globaux et des marges.
