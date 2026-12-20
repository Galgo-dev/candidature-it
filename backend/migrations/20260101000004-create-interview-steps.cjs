'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('interview_steps', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      application_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'applications', key: 'id' },
        onDelete: 'CASCADE',
      },
      type: {
        type: Sequelize.ENUM('rh', 'technique', 'live_coding', 'test_maison', 'manager', 'final'),
        allowNull: false,
      },
      scheduled_at: { type: Sequelize.DATE },
      outcome: {
        type: Sequelize.ENUM('a_venir', 'reussie', 'echouee'),
        allowNull: false,
        defaultValue: 'a_venir',
      },
      notes: { type: Sequelize.TEXT },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('interview_steps', ['application_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('interview_steps');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_interview_steps_type"');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_interview_steps_outcome"');
  },
};
