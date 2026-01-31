const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticateToken, isAdminOrReceptionist } = require('../middleware/auth.middleware');

// ================= DASHBOARD & STATISTICS =================
// Tất cả các route đều yêu cầu đăng nhập và là Manager hoặc Receptionist

// Tổng quan hệ thống
router.get('/overview', authenticateToken, isAdminOrReceptionist, dashboardController.getOverview);

// Thống kê hôm nay
router.get('/today', authenticateToken, isAdminOrReceptionist, dashboardController.getToday);

// ================= STATISTICS ROUTES =================

// Thống kê phòng
router.get('/statistics/rooms', authenticateToken, isAdminOrReceptionist, dashboardController.getRoomStatistics);

// Thống kê đặt phòng
// Query params: ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
router.get('/statistics/bookings', authenticateToken, isAdminOrReceptionist, dashboardController.getBookingStatistics);

// Thống kê khách hàng
router.get('/statistics/customers', authenticateToken, isAdminOrReceptionist, dashboardController.getCustomerStatistics);

// Thống kê doanh thu
// Query params: ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&groupBy=day|month|year
router.get('/statistics/revenue', authenticateToken, isAdminOrReceptionist, dashboardController.getRevenueStatistics);

// Thống kê dịch vụ
// Query params: ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
router.get('/statistics/services', authenticateToken, isAdminOrReceptionist, dashboardController.getServiceStatistics);

// Tỷ lệ lấp đầy phòng
// Query params: ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
router.get('/statistics/occupancy-rate', authenticateToken, isAdminOrReceptionist, dashboardController.getOccupancyRate);

module.exports = router;
