const Expense = require('../models/Expense');
const crud = require('../services/crudService');

module.exports = crud(Expense, 'Expense', {
  searchFields: ['title'],
  filterFields: ['category'],
});
