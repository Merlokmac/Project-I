const express = require('express');
const router = express.Router();
const roomController = require('../controllers/room.controller');

// GET /api/rooms/search - Tìm kiếm phòng
router.get('/search', roomController.search);

// GET /api/rooms/available - Tìm phòng trống theo ngày
router.get('/available', roomController.getAvailable);

// GET /api/rooms/statistics - Thống kê tình trạng phòng
router.get('/statistics', roomController.getStatistics);

// GET /api/rooms/by-type/{typeId} - Lấy phòng theo loại
router.get('/by-type/:typeId', roomController.getByType);

// GET /api/rooms/by-floor/{floor} - Lấy phòng theo tầng
router.get('/by-floor/:floor', roomController.getByFloor);

// GET /api/rooms - Lấy danh sách phòng
router.get('/', roomController.getAll);

// GET /api/rooms/{id} - Lấy chi tiết phòng
router.get('/:id', roomController.getById);

// POST /api/rooms - Thêm phòng mới
router.post('/', roomController.create);

// PUT /api/rooms/{id} - Cập nhật thông tin phòng
router.put('/:id', roomController.update);

// PATCH /api/rooms/{id}/status - Cập nhật trạng thái phòng
router.patch('/:id/status', roomController.updateStatus);

// DELETE /api/rooms/{id} - Xóa phòng
router.delete('/:id', roomController.delete);

module.exports = router;