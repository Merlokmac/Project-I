const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employee.controller');

// GET /api/employees/search 
router.get('/search', employeeController.search);

// GET /api/employees 
router.get('/', employeeController.getAll);

// GET /api/employees/{id} 
router.get('/:id', employeeController.getById);

// POST /api/employees 
router.post('/', employeeController.create);

// PUT /api/employees/{id} 
router.put('/:id', employeeController.update);

// PATCH /api/employees/{id}/status 
router.patch('/:id/status', employeeController.updateStatus);

// DELETE /api/employees/{id}
router.delete('/:id', employeeController.delete);

module.exports = router;