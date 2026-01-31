const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customer.controller');

// GET /api/customers/search - Tìm kiếm khách hàng 
router.get('/search', customerController.search);

// POST /api/customers/register - Đăng ký tài khoản khách hàng
router.post('/register', customerController.register);

// GET /api/customers - Lấy danh sách khách hàng
router.get('/', customerController.getAll);

// GET /api/customers/{id} - Lấy chi tiết khách hàng
router.get('/:id', customerController.getById);

// GET /api/customers/{id}/bookings - Lấy lịch sử đặt phòng của khách
router.get('/:id/bookings', customerController.getBookings);

// POST /api/customers - Thêm khách hàng mới 
router.post('/', customerController.create);

// PUT /api/customers/{id} - Cập nhật thông tin khách hàng 
router.put('/:id', customerController.update);

// DELETE /api/customers/{id} - Xóa khách hàng
router.delete('/:id', customerController.delete);

module.exports = router;