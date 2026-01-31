const express = require('express');
const router = express.Router();
const bookingServiceController = require('../controllers/bookingService.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// Lấy dịch vụ của một booking
router.get('/booking/:bookingId', authenticateToken, bookingServiceController.getByBooking);

// Lấy chi tiết booking service
router.get('/:id', authenticateToken, bookingServiceController.getById);

// Thêm dịch vụ vào booking
router.post('/', authenticateToken, bookingServiceController.create);

// Cập nhật số lượng dịch vụ
router.put('/:id', authenticateToken, bookingServiceController.update);

// Xóa dịch vụ khỏi booking
router.delete('/:id', authenticateToken, bookingServiceController.delete);

module.exports = router;
