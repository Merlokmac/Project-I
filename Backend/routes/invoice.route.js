const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoice.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// Tìm kiếm hóa đơn (phải đặt trước /:id)
router.get('/search', authenticateToken, invoiceController.search);

// Lấy hóa đơn chưa thanh toán (phải đặt trước /:id)
router.get('/unpaid', authenticateToken, invoiceController.getUnpaid);

// Lấy hóa đơn theo booking (phải đặt trước /:id)
router.get('/booking/:bookingId', authenticateToken, invoiceController.getByBooking);

// Lấy hóa đơn theo khách hàng (phải đặt trước /:id)
router.get('/customer/:customerId', authenticateToken, invoiceController.getByCustomer);

// Lấy danh sách hóa đơn
router.get('/', authenticateToken, invoiceController.getAll);

// Lấy chi tiết hóa đơn (route động - đặt sau các route cụ thể)
router.get('/:id', authenticateToken, invoiceController.getById);

// In hóa đơn (route cụ thể với /:id/print)
router.get('/:id/print', authenticateToken, invoiceController.print);

// Tạo hóa đơn
router.post('/', authenticateToken, invoiceController.create);

// Thanh toán hóa đơn
router.post('/:id/payment', authenticateToken, invoiceController.payment);

// Cập nhật hóa đơn
router.put('/:id', authenticateToken, invoiceController.update);

// Xóa hóa đơn
router.delete('/:id', authenticateToken, invoiceController.delete);

module.exports = router;