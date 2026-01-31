const express = require('express');
const router = express.Router();
const roomTypeController = require('../controllers/roomType.controller');
const { authenticateToken, isAdmin } = require('../middleware/auth.middleware');

// ================= ROOM TYPE MANAGEMENT =================

// Lấy danh sách tất cả loại phòng (Public - cho khách xem)
router.get('/', roomTypeController.getAll);

// Lấy chi tiết loại phòng (Public)
router.get('/:id', roomTypeController.getById);

// Thêm loại phòng mới (Chỉ Admin)
router.post('/', authenticateToken, roomTypeController.create);

// Cập nhật loại phòng (Chỉ Admin)
router.put('/:id', authenticateToken, roomTypeController.update);

// Xóa loại phòng (Chỉ Admin)
router.delete('/:id', authenticateToken, roomTypeController.delete);

module.exports = router;
