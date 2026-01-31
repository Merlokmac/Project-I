const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { authenticateToken, isStaff } = require('../middleware/auth.middleware');

// Áp dụng middleware xác thực cho tất cả các routes
router.use(authenticateToken);
// router.use(isStaff); // Chỉ cho phép Admin và Lễ tân

// GET /api/bookings/search - Tìm kiếm đặt phòng
router.get('/search', bookingController.search);

// GET /api/bookings/today - Lấy booking hôm nay
router.get('/today', bookingController.getToday);

// GET /api/bookings/upcoming - Lấy booking sắp tới
router.get('/upcoming', bookingController.getUpcoming);

// GET /api/bookings/by-customer/{customerId} - Lấy booking theo khách
router.get('/by-customer/:customerId', bookingController.getByCustomer);

// GET /api/bookings/by-room/{roomId} - Lấy booking theo phòng
router.get('/by-room/:roomId', bookingController.getByRoom);

// GET /api/bookings/by-status/{status} - Lấy booking theo trạng thái
router.get('/by-status/:status', bookingController.getByStatus);

// GET /api/bookings - Lấy danh sách đặt phòng
router.get('/', bookingController.getAll);

// GET /api/bookings/{id} - Lấy chi tiết đặt phòng
router.get('/:id', bookingController.getById);

// POST /api/bookings - Tạo đặt phòng mới (UC001 - Quản lý, UC002 - Lễ tân)
router.post('/', bookingController.create);

// PUT /api/bookings/{id} - Cập nhật thông tin đặt phòng
router.put('/:id', bookingController.update);

// PATCH /api/bookings/{id}/cancel - Hủy đặt phòng (UC018)
router.patch('/:id/cancel', bookingController.cancel);

// PATCH /api/bookings/{id}/confirm - Xác nhận đặt phòng
router.patch('/:id/confirm', bookingController.confirm);

// PATCH /api/bookings/{id}/checkin - Check-in
router.patch('/:id/checkin', bookingController.checkin);

// PATCH /api/bookings/{id}/checkout - Check-out
router.patch('/:id/checkout', bookingController.checkout);

// DELETE /api/bookings/{id} - Xóa đặt phòng
router.delete('/:id', bookingController.delete);

module.exports = router;