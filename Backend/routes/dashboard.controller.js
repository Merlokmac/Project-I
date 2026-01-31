const { getPool, sql } = require("../config/db");

// ================= TỔNG QUAN HỆ THỐNG =================
exports.getOverview = async (req, res) => {
  try {
    const pool = getPool();

    // Thống kê tổng quan
    const overview = await pool.request().query(`
      SELECT 
        -- Tổng số phòng
        (SELECT COUNT(*) FROM Room) AS TotalRooms,
        -- Phòng đang trống
        (SELECT COUNT(*) FROM Room WHERE Status = 'Available') AS AvailableRooms,
        -- Phòng đang được thuê
        (SELECT COUNT(*) FROM Room WHERE Status = 'Occupied') AS OccupiedRooms,
        -- Phòng đã đặt trước
        (SELECT COUNT(*) FROM Room WHERE Status = 'Reserved') AS ReservedRooms,
        -- Tổng số khách hàng
        (SELECT COUNT(*) FROM Customer) AS TotalCustomers,
        -- Tổng số booking
        (SELECT COUNT(*) FROM Booking) AS TotalBookings,
        -- Booking đang hoạt động (CheckedIn)
        (SELECT COUNT(*) FROM Booking WHERE Status = 'CheckedIn') AS ActiveBookings,
        -- Booking chờ xác nhận
        (SELECT COUNT(*) FROM Booking WHERE Status = 'Pending') AS PendingBookings,
        -- Tổng doanh thu (đã thanh toán)
        (SELECT COALESCE(SUM(FinalAmount), 0) FROM Invoice WHERE PaymentStatus = 'Paid') AS TotalRevenue,
        -- Doanh thu tháng này
        (SELECT COALESCE(SUM(FinalAmount), 0) 
         FROM Invoice 
         WHERE PaymentStatus = 'Paid' 
         AND MONTH(PaymentDate) = MONTH(GETDATE()) 
         AND YEAR(PaymentDate) = YEAR(GETDATE())) AS MonthlyRevenue,
        -- Số nhân viên
        (SELECT COUNT(*) FROM Employee WHERE IsActive = 1) AS ActiveEmployees
    `);

    res.json(overview.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= THỐNG KÊ HÔM NAY =================
exports.getToday = async (req, res) => {
  try {
    const pool = getPool();

    const today = await pool.request().query(`
      SELECT 
        -- Check-in hôm nay
        (SELECT COUNT(*) 
         FROM Booking 
         WHERE CAST(CheckInDate AS DATE) = CAST(GETDATE() AS DATE)
         AND Status IN ('Confirmed', 'CheckedIn')) AS TodayCheckIns,
        -- Check-out hôm nay
        (SELECT COUNT(*) 
         FROM Booking 
         WHERE CAST(CheckOutDate AS DATE) = CAST(GETDATE() AS DATE)
         AND Status = 'CheckedIn') AS TodayCheckOuts,
        -- Booking mới hôm nay
        (SELECT COUNT(*) 
         FROM Booking 
         WHERE CAST(BookingDate AS DATE) = CAST(GETDATE() AS DATE)) AS TodayBookings,
        -- Doanh thu hôm nay
        (SELECT COALESCE(SUM(FinalAmount), 0) 
         FROM Invoice 
         WHERE CAST(PaymentDate AS DATE) = CAST(GETDATE() AS DATE)
         AND PaymentStatus = 'Paid') AS TodayRevenue,
        -- Khách hàng mới hôm nay
        (SELECT COUNT(*) 
         FROM Customer 
         WHERE CAST(CreatedDate AS DATE) = CAST(GETDATE() AS DATE)) AS NewCustomers,
        -- Số phòng đang trống
        (SELECT COUNT(*) FROM Room WHERE Status = 'Available') AS AvailableRooms,
        -- Số phòng cần dọn dẹp
        (SELECT COUNT(*) FROM Room WHERE Status = 'Cleaning') AS RoomsNeedCleaning
    `);

    // Lấy danh sách check-in hôm nay
    const checkInsToday = await pool.request().query(`
      SELECT TOP 10
        b.BookingID,
        b.CheckInDate,
        b.CheckOutDate,
        b.Status,
        c.FullName AS CustomerName,
        c.PhoneNumber,
        r.RoomNumber,
        rt.TypeName AS RoomType
      FROM Booking b
      JOIN Customer c ON b.CustomerID = c.CustomerID
      JOIN Room r ON b.RoomID = r.RoomID
      JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
      WHERE CAST(b.CheckInDate AS DATE) = CAST(GETDATE() AS DATE)
      AND b.Status IN ('Confirmed', 'CheckedIn')
      ORDER BY b.CheckInDate DESC
    `);

    // Lấy danh sách check-out hôm nay
    const checkOutsToday = await pool.request().query(`
      SELECT TOP 10
        b.BookingID,
        b.CheckInDate,
        b.CheckOutDate,
        b.Status,
        c.FullName AS CustomerName,
        c.PhoneNumber,
        r.RoomNumber,
        rt.TypeName AS RoomType
      FROM Booking b
      JOIN Customer c ON b.CustomerID = c.CustomerID
      JOIN Room r ON b.RoomID = r.RoomID
      JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
      WHERE CAST(b.CheckOutDate AS DATE) = CAST(GETDATE() AS DATE)
      AND b.Status = 'CheckedIn'
      ORDER BY b.CheckOutDate
    `);

    res.json({
      summary: today.recordset[0],
      checkInsToday: checkInsToday.recordset,
      checkOutsToday: checkOutsToday.recordset
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= THỐNG KÊ PHÒNG =================
exports.getRoomStatistics = async (req, res) => {
  try {
    const pool = getPool();

    // Thống kê theo trạng thái
    const statusStats = await pool.request().query(`
      SELECT 
        Status,
        COUNT(*) AS Count
      FROM Room
      GROUP BY Status
      ORDER BY Count DESC
    `);

    // Thống kê theo loại phòng
    const typeStats = await pool.request().query(`
      SELECT 
        rt.TypeName,
        rt.BasePrice,
        COUNT(r.RoomID) AS TotalRooms,
        SUM(CASE WHEN r.Status = 'Available' THEN 1 ELSE 0 END) AS Available,
        SUM(CASE WHEN r.Status = 'Occupied' THEN 1 ELSE 0 END) AS Occupied,
        SUM(CASE WHEN r.Status = 'Reserved' THEN 1 ELSE 0 END) AS Reserved
      FROM RoomType rt
      LEFT JOIN Room r ON rt.RoomTypeID = r.RoomTypeID
      GROUP BY rt.RoomTypeID, rt.TypeName, rt.BasePrice
      ORDER BY rt.TypeName
    `);

    // Thống kê theo tầng
    const floorStats = await pool.request().query(`
      SELECT 
        COALESCE(FloorNumber, 0) AS FloorNumber,
        COUNT(*) AS TotalRooms,
        SUM(CASE WHEN Status = 'Available' THEN 1 ELSE 0 END) AS Available,
        SUM(CASE WHEN Status = 'Occupied' THEN 1 ELSE 0 END) AS Occupied
      FROM Room
      GROUP BY FloorNumber
      ORDER BY FloorNumber
    `);

    res.json({
      byStatus: statusStats.recordset,
      byType: typeStats.recordset,
      byFloor: floorStats.recordset
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= THỐNG KÊ ĐẶT PHÒNG =================
exports.getBookingStatistics = async (req, res) => {
  const { startDate, endDate } = req.query;

  try {
    const pool = getPool();

    let query = `
      SELECT 
        Status,
        COUNT(*) AS Count,
        SUM(TotalRoomCharge) AS TotalAmount
      FROM Booking
    `;

    const request = pool.request();

    if (startDate && endDate) {
      query += ` WHERE BookingDate BETWEEN @startDate AND @endDate`;
      request.input('startDate', sql.Date, startDate);
      request.input('endDate', sql.Date, endDate);
    }

    query += ` GROUP BY Status ORDER BY Count DESC`;

    const statusStats = await request.query(query);

    // Thống kê theo tháng (6 tháng gần nhất)
    const monthlyStats = await pool.request().query(`
      SELECT 
        YEAR(BookingDate) AS Year,
        MONTH(BookingDate) AS Month,
        COUNT(*) AS TotalBookings,
        SUM(TotalRoomCharge) AS TotalAmount,
        AVG(DATEDIFF(DAY, CheckInDate, CheckOutDate)) AS AvgStayDuration
      FROM Booking
      WHERE BookingDate >= DATEADD(MONTH, -6, GETDATE())
      GROUP BY YEAR(BookingDate), MONTH(BookingDate)
      ORDER BY Year DESC, Month DESC
    `);

    // Top loại phòng được đặt nhiều nhất
    const topRoomTypes = await pool.request().query(`
      SELECT TOP 5
        rt.TypeName,
        COUNT(b.BookingID) AS BookingCount,
        SUM(b.TotalRoomCharge) AS TotalRevenue
      FROM Booking b
      JOIN Room r ON b.RoomID = r.RoomID
      JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
      GROUP BY rt.RoomTypeID, rt.TypeName
      ORDER BY BookingCount DESC
    `);

    res.json({
      byStatus: statusStats.recordset,
      monthly: monthlyStats.recordset,
      topRoomTypes: topRoomTypes.recordset
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= THỐNG KÊ KHÁCH HÀNG =================
exports.getCustomerStatistics = async (req, res) => {
  try {
    const pool = getPool();

    // Tổng quan khách hàng
    const overview = await pool.request().query(`
      SELECT 
        COUNT(*) AS TotalCustomers,
        COUNT(CASE WHEN AccountID IS NOT NULL THEN 1 END) AS RegisteredCustomers,
        COUNT(CASE WHEN AccountID IS NULL THEN 1 END) AS GuestCustomers
      FROM Customer
    `);

    // Top khách hàng thân thiết (đặt nhiều nhất)
    const topCustomers = await pool.request().query(`
      SELECT TOP 10
        c.CustomerID,
        c.FullName,
        c.PhoneNumber,
        c.Email,
        COUNT(b.BookingID) AS TotalBookings,
        SUM(b.TotalRoomCharge) AS TotalSpent,
        MAX(b.BookingDate) AS LastBookingDate
      FROM Customer c
      JOIN Booking b ON c.CustomerID = b.CustomerID
      WHERE b.Status NOT IN ('Cancelled')
      GROUP BY c.CustomerID, c.FullName, c.PhoneNumber, c.Email
      ORDER BY TotalBookings DESC, TotalSpent DESC
    `);

    // Khách hàng mới theo tháng (6 tháng gần nhất)
    const newCustomersByMonth = await pool.request().query(`
      SELECT 
        YEAR(CreatedDate) AS Year,
        MONTH(CreatedDate) AS Month,
        COUNT(*) AS NewCustomers
      FROM Customer
      WHERE CreatedDate >= DATEADD(MONTH, -6, GETDATE())
      GROUP BY YEAR(CreatedDate), MONTH(CreatedDate)
      ORDER BY Year DESC, Month DESC
    `);

    res.json({
      overview: overview.recordset[0],
      topCustomers: topCustomers.recordset,
      newCustomersByMonth: newCustomersByMonth.recordset
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= THỐNG KÊ DOANH THU =================
exports.getRevenueStatistics = async (req, res) => {
  const { startDate, endDate, groupBy = 'month' } = req.query;

  try {
    const pool = getPool();

    // Tổng quan doanh thu
    const overview = await pool.request().query(`
      SELECT 
        COALESCE(SUM(FinalAmount), 0) AS TotalRevenue,
        COALESCE(SUM(RoomCharge), 0) AS TotalRoomRevenue,
        COALESCE(SUM(ServiceCharge), 0) AS TotalServiceRevenue,
        COALESCE(AVG(FinalAmount), 0) AS AverageInvoiceAmount,
        COUNT(*) AS TotalInvoices,
        SUM(CASE WHEN PaymentStatus = 'Paid' THEN 1 ELSE 0 END) AS PaidInvoices,
        SUM(CASE WHEN PaymentStatus = 'Unpaid' THEN 1 ELSE 0 END) AS UnpaidInvoices
      FROM Invoice
      WHERE PaymentStatus = 'Paid'
    `);

    // Doanh thu theo thời gian
    let timeQuery = '';
    if (groupBy === 'day') {
      timeQuery = `
        SELECT 
          CAST(PaymentDate AS DATE) AS Date,
          COALESCE(SUM(FinalAmount), 0) AS Revenue,
          COALESCE(SUM(RoomCharge), 0) AS RoomRevenue,
          COALESCE(SUM(ServiceCharge), 0) AS ServiceRevenue,
          COUNT(*) AS InvoiceCount
        FROM Invoice
        WHERE PaymentStatus = 'Paid'
      `;
    } else if (groupBy === 'month') {
      timeQuery = `
        SELECT 
          YEAR(PaymentDate) AS Year,
          MONTH(PaymentDate) AS Month,
          COALESCE(SUM(FinalAmount), 0) AS Revenue,
          COALESCE(SUM(RoomCharge), 0) AS RoomRevenue,
          COALESCE(SUM(ServiceCharge), 0) AS ServiceRevenue,
          COUNT(*) AS InvoiceCount
        FROM Invoice
        WHERE PaymentStatus = 'Paid'
      `;
    } else if (groupBy === 'year') {
      timeQuery = `
        SELECT 
          YEAR(PaymentDate) AS Year,
          COALESCE(SUM(FinalAmount), 0) AS Revenue,
          COALESCE(SUM(RoomCharge), 0) AS RoomRevenue,
          COALESCE(SUM(ServiceCharge), 0) AS ServiceRevenue,
          COUNT(*) AS InvoiceCount
        FROM Invoice
        WHERE PaymentStatus = 'Paid'
      `;
    }

    const request = pool.request();
    
    if (startDate && endDate) {
      timeQuery += ` AND PaymentDate BETWEEN @startDate AND @endDate`;
      request.input('startDate', sql.Date, startDate);
      request.input('endDate', sql.Date, endDate);
    } else {
      timeQuery += ` AND PaymentDate >= DATEADD(MONTH, -6, GETDATE())`;
    }

    if (groupBy === 'day') {
      timeQuery += ` GROUP BY CAST(PaymentDate AS DATE) ORDER BY Date DESC`;
    } else if (groupBy === 'month') {
      timeQuery += ` GROUP BY YEAR(PaymentDate), MONTH(PaymentDate) ORDER BY Year DESC, Month DESC`;
    } else if (groupBy === 'year') {
      timeQuery += ` GROUP BY YEAR(PaymentDate) ORDER BY Year DESC`;
    }

    const revenueByTime = await request.query(timeQuery);

    // Doanh thu theo phương thức thanh toán
    const paymentMethodStats = await pool.request().query(`
      SELECT 
        PaymentMethod,
        COUNT(*) AS TransactionCount,
        SUM(FinalAmount) AS TotalAmount
      FROM Invoice
      WHERE PaymentStatus = 'Paid'
      GROUP BY PaymentMethod
      ORDER BY TotalAmount DESC
    `);

    res.json({
      overview: overview.recordset[0],
      revenueByTime: revenueByTime.recordset,
      byPaymentMethod: paymentMethodStats.recordset
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= THỐNG KÊ DỊCH VỤ =================
exports.getServiceStatistics = async (req, res) => {
  const { startDate, endDate } = req.query;

  try {
    const pool = getPool();

    // Top dịch vụ được sử dụng nhiều nhất
    let query = `
      SELECT 
        s.ServiceID,
        s.ServiceName,
        s.Unit,
        s.Price AS CurrentPrice,
        COUNT(bs.BookingServiceID) AS UsageCount,
        SUM(bs.Quantity) AS TotalQuantity,
        SUM(bs.TotalPrice) AS TotalRevenue,
        AVG(bs.UnitPrice) AS AveragePrice
      FROM Service s
      LEFT JOIN BookingService bs ON s.ServiceID = bs.ServiceID
    `;

    const request = pool.request();

    if (startDate && endDate) {
      query += ` WHERE bs.UsageDate BETWEEN @startDate AND @endDate`;
      request.input('startDate', sql.Date, startDate);
      request.input('endDate', sql.Date, endDate);
    }

    query += `
      GROUP BY s.ServiceID, s.ServiceName, s.Unit, s.Price
      ORDER BY UsageCount DESC, TotalRevenue DESC
    `;

    const serviceStats = await request.query(query);

    // Dịch vụ theo tháng (6 tháng gần nhất)
    const monthlyServiceStats = await pool.request().query(`
      SELECT 
        YEAR(bs.UsageDate) AS Year,
        MONTH(bs.UsageDate) AS Month,
        COUNT(DISTINCT bs.ServiceID) AS UniqueServices,
        COUNT(bs.BookingServiceID) AS TotalUsage,
        SUM(bs.TotalPrice) AS TotalRevenue
      FROM BookingService bs
      WHERE bs.UsageDate >= DATEADD(MONTH, -6, GETDATE())
      GROUP BY YEAR(bs.UsageDate), MONTH(bs.UsageDate)
      ORDER BY Year DESC, Month DESC
    `);

    res.json({
      topServices: serviceStats.recordset,
      monthlyStats: monthlyServiceStats.recordset
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= TỶ LỆ LẤP ĐẦY PHÒNG =================
exports.getOccupancyRate = async (req, res) => {
  const { startDate, endDate } = req.query;

  try {
    const pool = getPool();

    // Tổng số phòng
    const totalRooms = await pool.request().query(`
      SELECT COUNT(*) AS TotalRooms FROM Room
    `);

    const total = totalRooms.recordset[0].TotalRooms;

    // Tỷ lệ lấp đầy hiện tại
    const currentOccupancy = await pool.request().query(`
      SELECT 
        COUNT(CASE WHEN Status IN ('Occupied', 'Reserved') THEN 1 END) AS OccupiedRooms,
        COUNT(*) AS TotalRooms,
        CAST(COUNT(CASE WHEN Status IN ('Occupied', 'Reserved') THEN 1 END) AS FLOAT) / 
        NULLIF(COUNT(*), 0) * 100 AS OccupancyRate
      FROM Room
    `);

    // Tỷ lệ lấp đầy theo tháng
    const monthlyOccupancy = await pool.request().query(`
      WITH MonthlyData AS (
        SELECT 
          YEAR(b.CheckInDate) AS Year,
          MONTH(b.CheckInDate) AS Month,
          COUNT(DISTINCT b.RoomID) AS OccupiedRooms,
          ${total} AS TotalRooms
        FROM Booking b
        WHERE b.Status IN ('CheckedIn', 'CheckedOut', 'Completed')
        AND b.CheckInDate >= DATEADD(MONTH, -12, GETDATE())
        GROUP BY YEAR(b.CheckInDate), MONTH(b.CheckInDate)
      )
      SELECT 
        Year,
        Month,
        OccupiedRooms,
        TotalRooms,
        CAST(OccupiedRooms AS FLOAT) / NULLIF(TotalRooms, 0) * 100 AS OccupancyRate
      FROM MonthlyData
      ORDER BY Year DESC, Month DESC
    `);

    // Tỷ lệ lấp đầy theo loại phòng
    const occupancyByRoomType = await pool.request().query(`
      SELECT 
        rt.TypeName,
        COUNT(r.RoomID) AS TotalRooms,
        SUM(CASE WHEN r.Status IN ('Occupied', 'Reserved') THEN 1 ELSE 0 END) AS OccupiedRooms,
        CAST(SUM(CASE WHEN r.Status IN ('Occupied', 'Reserved') THEN 1 ELSE 0 END) AS FLOAT) / 
        NULLIF(COUNT(r.RoomID), 0) * 100 AS OccupancyRate
      FROM RoomType rt
      LEFT JOIN Room r ON rt.RoomTypeID = r.RoomTypeID
      GROUP BY rt.RoomTypeID, rt.TypeName
      ORDER BY OccupancyRate DESC
    `);

    // Dự đoán lấp đầy trong 7 ngày tới
    const upcomingOccupancy = await pool.request().query(`
      SELECT 
        CAST(b.CheckInDate AS DATE) AS Date,
        COUNT(DISTINCT b.RoomID) AS BookedRooms,
        ${total} AS TotalRooms,
        CAST(COUNT(DISTINCT b.RoomID) AS FLOAT) / ${total} * 100 AS ProjectedOccupancyRate
      FROM Booking b
      WHERE b.CheckInDate BETWEEN GETDATE() AND DATEADD(DAY, 7, GETDATE())
      AND b.Status IN ('Confirmed', 'CheckedIn')
      GROUP BY CAST(b.CheckInDate AS DATE)
      ORDER BY Date
    `);

    res.json({
      current: currentOccupancy.recordset[0],
      monthly: monthlyOccupancy.recordset,
      byRoomType: occupancyByRoomType.recordset,
      upcoming: upcomingOccupancy.recordset
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
