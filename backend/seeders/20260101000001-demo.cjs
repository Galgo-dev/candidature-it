'use strict';

const bcrypt = require('bcrypt');

// Compte de démo : demo@example.com / demo1234 (données fictives, à ne pas seeder en production).
const EMAIL = 'demo@example.com';

const day = (offset) => new Date(Date.now() + offset * 86400000);
const dateOnly = (offset) => day(offset).toISOString().slice(0, 10);

module.exports = {
  async up(queryInterface, Sequelize) {
    // Rejouable : repart d'un compte de démo propre (les CASCADE vident le reste).
    await queryInterface.bulkDelete('users', { email: EMAIL });
    const stamps = { created_at: new Date(), updated_at: new Date() };
    const insert = async (table, rows, attributes) =>
      (await queryInterface.bulkInsert(table, rows.map((row) => ({ ...row, ...stamps })), { returning: ['id'] }, attributes))
        .map((row) => row.id);

    const [user_id] = await insert('users', [
      { email: EMAIL, password: bcrypt.hashSync('demo1234', 10), name: 'Camille Démo' },
    ]);

    const [esn, startup, editeur, client] = await insert('companies', [
      { user_id, name: 'Nexia Conseil', type: 'esn', website: 'https://nexia-conseil.example', notes: 'ESN régionale, missions en régie.' },
      { user_id, name: 'Pixelo', type: 'startup', website: 'https://pixelo.example', notes: null },
      { user_id, name: 'Logidata', type: 'editeur', website: null, notes: 'Éditeur de logiciels de gestion.' },
      { user_id, name: 'Banque du Nord', type: 'client_final', website: null, notes: null },
    ]);

    const base = { user_id, job_url: null, remote: null, salary_min: null, salary_max: null, applied_at: null, next_action_at: null, notes: null };
    const [, fullstack, backend, , devops] = await insert(
      'applications',
      [
        { ...base, company_id: esn, title: 'Développeur React junior', source: 'linkedin', contract: 'cdi', remote: 'hybride', stack: ['react', 'typescript', 'css'], salary_min: 32, salary_max: 38, status: 'a_postuler', next_action_at: dateOnly(2) },
        { ...base, company_id: startup, title: 'Développeur full-stack JS', job_url: 'https://pixelo.example/jobs/fullstack', source: 'welcome_to_the_jungle', contract: 'cdi', remote: 'full_remote', stack: ['react', 'node.js', 'postgresql', 'docker'], salary_min: 38, salary_max: 45, status: 'entretien', applied_at: dateOnly(-12), next_action_at: dateOnly(-1), notes: 'Relancer après le live coding.' },
        { ...base, company_id: editeur, title: 'Développeur back-end Node.js', source: 'indeed', contract: 'cdi', remote: 'hybride', stack: ['node.js', 'express', 'postgresql'], salary_min: 36, salary_max: 42, status: 'offre', applied_at: dateOnly(-25) },
        { ...base, company_id: client, title: 'Développeur Java / Angular', source: 'apec', contract: 'cdd', remote: 'sur_site', stack: ['java', 'spring', 'angular'], status: 'postulee', applied_at: dateOnly(-8), next_action_at: dateOnly(0) },
        { ...base, company_id: esn, title: 'Ingénieur DevOps', source: 'cooptation', contract: 'cdi', stack: ['docker', 'kubernetes', 'ci/cd'], salary_min: 40, salary_max: 48, status: 'refusee', applied_at: dateOnly(-30) },
        { ...base, company_id: startup, title: 'Alternance développeur web', source: 'spontanee', contract: 'alternance', stack: ['javascript', 'react'], status: 'abandonnee', applied_at: dateOnly(-40) },
      ],
      { stack: { type: Sequelize.ARRAY(Sequelize.STRING) } },
    );

    await insert('interview_steps', [
      { application_id: fullstack, type: 'rh', scheduled_at: day(-9), outcome: 'reussie', notes: 'Échange de 30 minutes en visio.' },
      { application_id: fullstack, type: 'live_coding', scheduled_at: day(-3), outcome: 'a_venir', notes: 'Exercice React en partage d’écran.' },
      { application_id: backend, type: 'rh', scheduled_at: day(-20), outcome: 'reussie', notes: null },
      { application_id: backend, type: 'test_maison', scheduled_at: day(-15), outcome: 'reussie', notes: 'API REST à rendre sous 5 jours.' },
      { application_id: backend, type: 'final', scheduled_at: day(-6), outcome: 'reussie', notes: null },
      { application_id: devops, type: 'technique', scheduled_at: day(-22), outcome: 'echouee', notes: 'Questions Kubernetes trop avancées.' },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { email: EMAIL });
  },
};
