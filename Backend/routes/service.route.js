const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/service.controller');
const { authenticateToken, isAdmin, isAdminOrReceptionist } = require('../middleware/auth.middleware');

// ================= SERVICE MANAGEMENT APIs =================

// Lấy dịch vụ đang hoạt động (Public - để khách xem)
router.get('/active', serviceController.getActive);

// Tìm kiếm dịch vụ (UC017) - Public
// Query params: ?keyword=xxx&minPrice=xxx&maxPrice=xxx&isActive=true/false
router.get('/search', serviceController.search);

// Lấy danh sách tất cả dịch vụ (Admin/Receptionist)
// Query params: ?isActive=true/false
router.get('/', authenticateToken, isAdminOrReceptionist, serviceController.getAll);

// Lấy chi tiết dịch vụ (Admin/Receptionist)
router.get('/:id', authenticateToken, isAdminOrReceptionist, serviceController.getById);

// Lấy thống kê sử dụng dịch vụ (Admin/Receptionist)
// Query params: ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
router.get('/:id/usage-stats', authenticateToken, isAdminOrReceptionist, serviceController.getUsageStats);

// Thêm dịch vụ mới (UC014) - Chỉ Admin
router.post('/', authenticateToken, isAdmin, serviceController.create);

// Cập nhật dịch vụ (UC015) - Chỉ Admin
router.put('/:id', authenticateToken, isAdmin, serviceController.update);

// Kích hoạt/Vô hiệu hóa dịch vụ - Admin/Receptionist
router.patch('/:id/status', authenticateToken, isAdminOrReceptionist, serviceController.toggleStatus);

// Xóa dịch vụ (UC016) - Chỉ Admin
// Query params: ?force=true để xóa cứng (kể cả đã được sử dụng)
router.delete('/:id', authenticateToken, isAdmin, serviceController.delete);

module.exports = router;