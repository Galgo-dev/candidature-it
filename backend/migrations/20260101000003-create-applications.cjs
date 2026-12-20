'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('applications', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'companies', key: 'id' },
        onDelete: 'CASCADE',
      },
      title: { type: Sequelize.STRING, allowNull: false },
      job_url: { type: Sequelize.STRING },
      source: {
        type: Sequelize.ENUM('linkedin', 'welcome_to_the_jungle', 'indeed', 'apec', 'cooptation', 'spontanee', 'autre'),
        allowNull: false,
      },
      contract: {
        type: Sequelize.ENUM('cdi', 'cdd', 'alternance', 'stage', 'freelance'),
        allowNull: false,
      },
      remote: { type: Sequelize.ENUM('sur_site', 'hybride', 'full_remote') },
      stack: { type: Sequelize.ARRAY(Sequelize.STRING), allowNull: false, defaultValue: [] },
      salary_min: { type: Sequelize.INTEGER },
      salary_max: { type: Sequelize.INTEGER },
      status: {
        type: Sequelize.ENUM('a_postuler', 'postulee', 'entretien', 'offre', 'acceptee', 'refusee', 'abandonnee'),
        allowNull: false,
        defaultValue: 'a_postuler',
      },
      applied_at: { type: Sequelize.DATEONLY },
      next_action_at: { type: Sequelize.DATEONLY },
      notes: { type: Sequelize.TEXT },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('applications', ['user_id']);
    await queryInterface.addIndex('applications', ['company_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('applications');
    for (const column of ['source', 'contract', 'remote', 'status']) {
      await queryInterface.sequelize.query(`DROP TYPE IF EXISTS "enum_applications_${column}"`);
    }
  },
};
