// Valeurs d'ENUM du §5 de CLAUDE.md et leur libellé.
export const COMPANY_TYPES = {
  esn: 'ESN',
  client_final: 'Client final',
  startup: 'Startup',
  editeur: 'Éditeur',
  agence: 'Agence',
  autre: 'Autre',
}

export const SOURCES = {
  linkedin: 'LinkedIn',
  welcome_to_the_jungle: 'Welcome to the Jungle',
  indeed: 'Indeed',
  apec: 'Apec',
  cooptation: 'Cooptation',
  spontanee: 'Candidature spontanée',
  autre: 'Autre',
}

export const CONTRACTS = {
  cdi: 'CDI',
  cdd: 'CDD',
  alternance: 'Alternance',
  stage: 'Stage',
  freelance: 'Freelance',
}

export const REMOTES = {
  sur_site: 'Sur site',
  hybride: 'Hybride',
  full_remote: 'Full remote',
}

export const STATUSES = {
  a_postuler: 'À postuler',
  postulee: 'Postulée',
  entretien: 'Entretien',
  offre: 'Offre',
  acceptee: 'Acceptée',
  refusee: 'Refusée',
  abandonnee: 'Abandonnée',
}

export const STEP_TYPES = {
  rh: 'RH',
  technique: 'Technique',
  live_coding: 'Live coding',
  test_maison: 'Test à la maison',
  manager: 'Manager',
  final: 'Final',
}

export const OUTCOMES = {
  a_venir: 'À venir',
  reussie: 'Réussie',
  echouee: 'Échouée',
}

// DATEONLY « 2026-01-31 » -> « 31/01/2026 », sans passer par Date (pas de décalage de fuseau).
export const formatDate = (d) => (d ? d.split('-').reverse().join('/') : '—')
