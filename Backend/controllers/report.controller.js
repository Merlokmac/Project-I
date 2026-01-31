const { getPool, sql } = require("../config/db");

// Thống kê doanh thu tổng quan
exports.getRevenue = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request().query(`
      SELECT 
        COUNT(i.InvoiceID) as TotalInvoices,
        SUM(CASE WHEN i.PaymentStatus = 'Paid' THEN i.TotalAmount ELSE 0 END) as TotalRevenue,
        SUM(CASE WHEN i.PaymentStatus = 'Unpaid' THEN i.TotalAmount ELSE 0 END) as UnpaidAmount,
        COUNT(CASE WHEN i.PaymentStatus = 'Paid' THEN 1 END) as PaidInvoices,
        COUNT(CASE WHEN i.PaymentStatus = 'Unpaid' THEN 1 END) as UnpaidInvoices
      FROM Invoice i
    `);

    // Thống kê booking
    const bookingStats = await pool.request().query(`
      SELECT 
        COUNT(*) as TotalBookings,
        COUNT(CASE WHEN Status = 'Confirmed' THEN 1 END) as ConfirmedBookings,
        COUNT(CASE WHEN Status = 'Pending' THEN 1 END) as PendingBookings,
        COUNT(CASE WHEN Status = 'CheckedIn' THEN 1 END) as CheckedInBookings,
        COUNT(CASE WHEN Status = 'CheckedOut' THEN 1 END) as CheckedOutBookings,
        COUNT(CASE WHEN Status = 'Cancelled' THEN 1 END) as CancelledBookings
      FROM Booking
    `);

    // Thống kê phòng
    const roomStats = await pool.request().query(`
      SELECT 
        COUNT(*) as TotalRooms,
        COUNT(CASE WHEN Status = 'Available' THEN 1 END) as AvailableRooms,
        COUNT(CASE WHEN Status = 'Occupied' THEN 1 END) as OccupiedRooms,
        COUNT(CASE WHEN Status = 'Maintenance' THEN 1 END) as MaintenanceRooms
      FROM Room
    `);

    res.json({
      revenue: result.recordset[0],
      bookings: bookingStats.recordset[0],
      rooms: roomStats.recordset[0]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Doanh thu theo ngày
exports.getDailyRevenue = async (req, res) => {
  const { date } = req.query;

  try {
    const pool = getPool();
    const request = pool.request();

    let query = `
      SELECT 
        CAST(i.PaymentDate AS DATE) as Date,
        COUNT(i.InvoiceID) as TotalInvoices,
        SUM(i.TotalAmount) as TotalRevenue,
        COUNT(CASE WHEN i.PaymentStatus = 'Paid' THEN 1 END) as PaidInvoices
      FROM Invoice i
      WHERE i.PaymentStatus = 'Paid'
    `;

    if (date) {
      query += ` AND CAST(i.PaymentDate AS DATE) = @date`;
      request.input('date', sql.Date, date);
    } else {
      query += ` AND CAST(i.PaymentDate AS DATE) = CAST(GETDATE() AS DATE)`;
    }

    query += ` GROUP BY CAST(i.PaymentDate AS DATE)`;

    const result = await request.query(query);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Doanh thu theo tháng
exports.getMonthlyRevenue = async (req, res) => {
  const { year, month } = req.query;

  try {
    const pool = getPool();
    const request = pool.request();

    let query = `
      SELECT 
        YEAR(i.PaymentDate) as Year,
        MONTH(i.PaymentDate) as Month,
        COUNT(i.InvoiceID) as TotalInvoices,
        SUM(i.TotalAmount) as TotalRevenue,
        COUNT(CASE WHEN i.PaymentStatus = 'Paid' THEN 1 END) as PaidInvoices
      FROM Invoice i
      WHERE i.PaymentStatus = 'Paid'
    `;

    if (year && month) {
      query += ` AND YEAR(i.PaymentDate) = @year AND MONTH(i.PaymentDate) = @month`;
      request.input('year', sql.Int, year);
      request.input('month', sql.Int, month);
    } else if (year) {
      query += ` AND YEAR(i.PaymentDate) = @year`;
      request.input('year', sql.Int, year);
    } else {
      query += ` AND YEAR(i.PaymentDate) = YEAR(GETDATE()) AND MONTH(i.PaymentDate) = MONTH(GETDATE())`;
    }

    query += ` GROUP BY YEAR(i.PaymentDate), MONTH(i.PaymentDate)`;

    const result = await request.query(query);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Doanh thu theo năm
exports.getYearlyRevenue = async (req, res) => {
  const { year } = req.query;

  try {
    const pool = getPool();
    const request = pool.request();

    let query = `
      SELECT 
        YEAR(i.PaymentDate) as Year,
        MONTH(i.PaymentDate) as Month,
        COUNT(i.InvoiceID) as TotalInvoices,
        SUM(i.TotalAmount) as TotalRevenue
      FROM Invoice i
      WHERE i.PaymentStatus = 'Paid'
    `;

    if (year) {
      query += ` AND YEAR(i.PaymentDate) = @year`;
      request.input('year', sql.Int, year);
    } else {
      query += ` AND YEAR(i.PaymentDate) = YEAR(GETDATE())`;
    }

    query += ` GROUP BY YEAR(i.PaymentDate), MONTH(i.PaymentDate) ORDER BY Month`;

    const result = await request.query(query);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Doanh thu theo khoảng tùy chỉnh
exports.getCustomRevenue = async (req, res) => {
  const { fromDate, toDate } = req.query;

  if (!fromDate || !toDate) {
    return res.status(400).json({ message: "Thiếu thông tin khoảng thời gian" });
  }

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('fromDate', sql.DateTime, fromDate)
      .input('toDate', sql.DateTime, toDate)
      .query(`
        SELECT 
          CAST(i.PaymentDate AS DATE) as Date,
          COUNT(i.InvoiceID) as TotalInvoices,
          SUM(i.TotalAmount) as TotalRevenue,
          COUNT(CASE WHEN i.PaymentStatus = 'Paid' THEN 1 END) as PaidInvoices
        FROM Invoice i
        WHERE i.PaymentStatus = 'Paid'
        AND i.PaymentDate >= @fromDate
        AND i.PaymentDate <= @toDate
        GROUP BY CAST(i.PaymentDate AS DATE)
        ORDER BY Date
      `);

    // Tổng hợp
    const summary = await pool.request()
      .input('fromDate', sql.DateTime, fromDate)
      .input('toDate', sql.DateTime, toDate)
      .query(`
        SELECT 
          COUNT(i.InvoiceID) as TotalInvoices,
          SUM(i.TotalAmount) as TotalRevenue,
          AVG(i.TotalAmount) as AverageRevenue,
          MIN(i.TotalAmount) as MinRevenue,
          MAX(i.TotalAmount) as MaxRevenue
        FROM Invoice i
        WHERE i.PaymentStatus = 'Paid'
        AND i.PaymentDate >= @fromDate
        AND i.PaymentDate <= @toDate
      `);

    res.json({
      daily: result.recordset,
      summary: summary.recordset[0]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Tạo báo cáo doanh thu
exports.generateReport = async (req, res) => {
  const { type, fromDate, toDate } = req.body;

  if (!type) {
    return res.status(400).json({ message: "Thiếu loại báo cáo" });
  }

  try {
    const pool = getPool();
    let query = '';
    const request = pool.request();

    switch (type) {
      case 'daily':
        query = `
          SELECT 
            CAST(i.PaymentDate AS DATE) as Date,
            COUNT(i.InvoiceID) as TotalInvoices,
            SUM(i.TotalAmount) as TotalRevenue,
            b.RoomID,
            r.RoomNumber,
            r.RoomType,
            c.FullName as CustomerName
          FROM Invoice i
          LEFT JOIN Booking b ON i.BookingID = b.BookingID
          LEFT JOIN Room r ON b.RoomID = r.RoomID
          LEFT JOIN Customer c ON b.CustomerID = c.CustomerID
          WHERE i.PaymentStatus = 'Paid'
          AND CAST(i.PaymentDate AS DATE) = CAST(GETDATE() AS DATE)
          GROUP BY CAST(i.PaymentDate AS DATE), b.RoomID, r.RoomNumber, r.RoomType, c.FullName
        `;
        break;

      case 'monthly':
        query = `
          SELECT 
            YEAR(i.PaymentDate) as Year,
            MONTH(i.PaymentDate) as Month,
            COUNT(i.InvoiceID) as TotalInvoices,
            SUM(i.TotalAmount) as TotalRevenue,
            AVG(i.TotalAmount) as AverageRevenue
          FROM Invoice i
          WHERE i.PaymentStatus = 'Paid'
          AND YEAR(i.PaymentDate) = YEAR(GETDATE())
          AND MONTH(i.PaymentDate) = MONTH(GETDATE())
          GROUP BY YEAR(i.PaymentDate), MONTH(i.PaymentDate)
        `;
        break;

      case 'custom':
        if (!fromDate || !toDate) {
          return res.status(400).json({ message: "Thiếu thông tin khoảng thời gian" });
        }
        query = `
          SELECT 
            CAST(i.PaymentDate AS DATE) as Date,
            COUNT(i.InvoiceID) as TotalInvoices,
            SUM(i.TotalAmount) as TotalRevenue,
            r.RoomType,
            COUNT(DISTINCT b.RoomID) as TotalRooms
          FROM Invoice i
          LEFT JOIN Booking b ON i.BookingID = b.BookingID
          LEFT JOIN Room r ON b.RoomID = r.RoomID
          WHERE i.PaymentStatus = 'Paid'
          AND i.PaymentDate >= @fromDate
          AND i.PaymentDate <= @toDate
          GROUP BY CAST(i.PaymentDate AS DATE), r.RoomType
          ORDER BY Date
        `;
        request.input('fromDate', sql.DateTime, fromDate);
        request.input('toDate', sql.DateTime, toDate);
        break;

      default:
        return res.status(400).json({ message: "Loại báo cáo không hợp lệ" });
    }

    const result = await request.query(query);

    // Top rooms by revenue
    const topRooms = await pool.request()
      .query(`
        SELECT TOP 10
          r.RoomNumber,
          r.RoomType,
          COUNT(b.BookingID) as TotalBookings,
          SUM(i.TotalAmount) as TotalRevenue
        FROM Invoice i
        LEFT JOIN Booking b ON i.BookingID = b.BookingID
        LEFT JOIN Room r ON b.RoomID = r.RoomID
        WHERE i.PaymentStatus = 'Paid'
        GROUP BY r.RoomNumber, r.RoomType
        ORDER BY TotalRevenue DESC
      `);

    res.json({
      data: result.recordset,
      topRooms: topRooms.recordset,
      generatedAt: new Date()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Thống kê theo loại phòng
exports.getRevenueByRoomType = async (req, res) => {
  const { fromDate, toDate } = req.query;

  try {
    const pool = getPool();
    const request = pool.request();

    let query = `
      SELECT 
        r.RoomType,
        COUNT(DISTINCT b.BookingID) as TotalBookings,
        SUM(i.TotalAmount) as TotalRevenue,
        AVG(i.TotalAmount) as AverageRevenue,
        COUNT(DISTINCT b.RoomID) as TotalRooms
      FROM Invoice i
      LEFT JOIN Booking b ON i.BookingID = b.BookingID
      LEFT JOIN Room r ON b.RoomID = r.RoomID
      WHERE i.PaymentStatus = 'Paid'
    `;

    if (fromDate && toDate) {
      query += ` AND i.PaymentDate >= @fromDate AND i.PaymentDate <= @toDate`;
      request.input('fromDate', sql.DateTime, fromDate);
      request.input('toDate', sql.DateTime, toDate);
    }

    query += ` GROUP BY r.RoomType ORDER BY TotalRevenue DESC`;

    const result = await request.query(query);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
