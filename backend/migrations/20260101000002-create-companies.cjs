'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('companies', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
      },
      name: { type: Sequelize.STRING, allowNull: false },
      type: {
        type: Sequelize.ENUM('esn', 'client_final', 'startup', 'editeur', 'agence', 'autre'),
        allowNull: false,
      },
      website: { type: Sequelize.STRING },
      notes: { type: Sequelize.TEXT },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('companies', ['user_id', 'name'], {
      unique: true,
      name: 'companies_user_id_name_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('companies');
    // dropTable ne supprime pas les types ENUM de PostgreSQL.
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_companies_type"');
  },
};
