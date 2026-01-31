const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const { authenticateToken, isAdmin } = require('../middleware/auth.middleware');

// Thống kê doanh thu tổng quan
router.get('/revenue', authenticateToken, reportController.getRevenue);

// Doanh thu theo ngày
router.get('/revenue/daily', authenticateToken, reportController.getDailyRevenue);

// Doanh thu theo tháng
router.get('/revenue/monthly', authenticateToken, reportController.getMonthlyRevenue);

// Doanh thu theo năm
router.get('/revenue/yearly', authenticateToken, reportController.getYearlyRevenue);

// Doanh thu theo khoảng tùy chỉnh
router.get('/revenue/custom', authenticateToken, reportController.getCustomRevenue);

// Tạo báo cáo doanh thu
router.post('/revenue/generate', authenticateToken, isAdmin, reportController.generateReport);

// Thống kê theo loại phòng
router.get('/revenue/by-room-type', authenticateToken, reportController.getRevenueByRoomType);

module.exports = router;
