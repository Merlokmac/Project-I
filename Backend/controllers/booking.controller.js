const { getPool, sql } = require("../config/db");

// GET /api/bookings - Lấy danh sách đặt phòng
exports.getAll = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request().query(`
      SELECT 
        b.BookingID, b.CheckInDate, b.CheckOutDate, b.BookingDate,
        b.Status, b.NumberOfGuests, b.TotalRoomCharge, b.SpecialRequests,
        c.CustomerID, c.FullName as CustomerName, c.PhoneNumber as CustomerPhone,
        c.Email as CustomerEmail,
        r.RoomID, r.RoomNumber,
        rt.TypeName as RoomType, rt.BasePrice as PricePerNight,
        e.FullName as CreatedByEmployee
      FROM Booking b
      INNER JOIN Customer c ON b.CustomerID = c.CustomerID
      INNER JOIN Room r ON b.RoomID = r.RoomID
      INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
      LEFT JOIN Employee e ON b.CreatedByEmployeeID = e.EmployeeID
      ORDER BY b.BookingDate DESC
    `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/bookings/{id} - Lấy chi tiết đặt phòng
exports.getById = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          b.BookingID, b.CheckInDate, b.CheckOutDate, b.BookingDate,
          b.Status, b.NumberOfGuests, b.TotalRoomCharge, 
          b.SpecialRequests, b.CancelledDate, b.CancelReason,
          c.CustomerID, c.FullName as CustomerName, c.PhoneNumber as CustomerPhone,
          c.Email as CustomerEmail, c.IDCardNumber,
          r.RoomID, r.RoomNumber,
          rt.RoomTypeID, rt.TypeName as RoomType, rt.BasePrice as PricePerNight,
          e.FullName as CreatedByEmployee
        FROM Booking b
        INNER JOIN Customer c ON b.CustomerID = c.CustomerID
        INNER JOIN Room r ON b.RoomID = r.RoomID
        INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
        LEFT JOIN Employee e ON b.CreatedByEmployeeID = e.EmployeeID
        WHERE b.BookingID = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy đặt phòng" });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/bookings - Tạo đặt phòng mới (UC001 - Quản lý, UC002 - Lễ tân)
exports.create = async (req, res) => {
  const { 
    RoomID, CustomerID, CheckInDate, CheckOutDate, 
    NumberOfGuests, SpecialRequests, CreatedByEmployeeID 
  } = req.body;

  if (!RoomID || !CustomerID || !CheckInDate || !CheckOutDate) {
    return res.status(400).json({ 
      message: "Thiếu thông tin bắt buộc (phòng, khách, ngày)" 
    });
  }

  try {
    const pool = getPool();

    // Kiểm tra phòng có trống không
    const checkAvailable = await pool.request()
      .input('RoomID', sql.Int, RoomID)
      .input('CheckInDate', sql.Date, CheckInDate)
      .input('CheckOutDate', sql.Date, CheckOutDate)
      .query(`
        SELECT COUNT(*) AS Total
        FROM Booking
        WHERE RoomID = @RoomID
        AND Status NOT IN ('Cancelled', 'Completed')
        AND (
          (@CheckInDate BETWEEN CheckInDate AND CheckOutDate)
          OR (@CheckOutDate BETWEEN CheckInDate AND CheckOutDate)
          OR (CheckInDate BETWEEN @CheckInDate AND @CheckOutDate)
        )
      `);

    if (checkAvailable.recordset[0].Total > 0) {
      return res.status(400).json({ message: "Phòng đã được đặt trong khoảng thời gian này" });
    }

    // Tính số ngày và giá phòng
    const roomPrice = await pool.request()
      .input('RoomID', sql.Int, RoomID)
      .query(`
        SELECT rt.BasePrice
        FROM Room r
        INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
        WHERE r.RoomID = @RoomID
      `);

    const basePrice = roomPrice.recordset[0].BasePrice;
    const nights = Math.ceil((new Date(CheckOutDate) - new Date(CheckInDate)) / (1000 * 60 * 60 * 24));
    const totalCharge = basePrice * nights;

    const result = await pool.request()
      .input('RoomID', sql.Int, RoomID)
      .input('CustomerID', sql.Int, CustomerID)
      .input('CheckInDate', sql.Date, CheckInDate)
      .input('CheckOutDate', sql.Date, CheckOutDate)
      .input('NumberOfGuests', sql.Int, NumberOfGuests || null)
      .input('SpecialRequests', sql.NVarChar, SpecialRequests || null)
      .input('TotalRoomCharge', sql.Decimal(18, 2), totalCharge)
      .input('CreatedByEmployeeID', sql.Int, CreatedByEmployeeID || null)
      .query(`
        INSERT INTO Booking (
          RoomID, CustomerID, CheckInDate, CheckOutDate, 
          NumberOfGuests, SpecialRequests, TotalRoomCharge, 
          Status, CreatedByEmployeeID
        )
        OUTPUT INSERTED.BookingID
        VALUES (
          @RoomID, @CustomerID, @CheckInDate, @CheckOutDate,
          @NumberOfGuests, @SpecialRequests, @TotalRoomCharge,
          'Pending', @CreatedByEmployeeID
        )
      `);

    const BookingID = result.recordset[0].BookingID;

    res.json({ 
      message: "Tạo đặt phòng thành công", 
      BookingID,
      TotalRoomCharge: totalCharge
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/bookings/{id} - Cập nhật thông tin đặt phòng
exports.update = async (req, res) => {
  const { id } = req.params;
  const { NumberOfGuests, SpecialRequests } = req.body;

  try {
    const pool = getPool();

    await pool.request()
      .input('id', sql.Int, id)
      .input('NumberOfGuests', sql.Int, NumberOfGuests)
      .input('SpecialRequests', sql.NVarChar, SpecialRequests || null)
      .query(`
        UPDATE Booking
        SET NumberOfGuests = @NumberOfGuests,
            SpecialRequests = @SpecialRequests
        WHERE BookingID = @id
      `);

    res.json({ message: "Cập nhật đặt phòng thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /api/bookings/{id}/cancel - Hủy đặt phòng (UC018)
exports.cancel = async (req, res) => {
  const { id } = req.params;
  const { CancelReason } = req.body;

  try {
    const pool = getPool();

    await pool.request()
      .input('id', sql.Int, id)
      .input('CancelReason', sql.NVarChar, CancelReason || null)
      .query(`
        UPDATE Booking
        SET Status = 'Cancelled',
            CancelledDate = GETDATE(),
            CancelReason = @CancelReason
        WHERE BookingID = @id
      `);

    res.json({ message: "Hủy đặt phòng thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /api/bookings/{id}/confirm - Xác nhận đặt phòng
exports.confirm = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();

    await pool.request()
      .input('id', sql.Int, id)
      .query(`
        UPDATE Booking
        SET Status = 'Confirmed'
        WHERE BookingID = @id
      `);

    res.json({ message: "Xác nhận đặt phòng thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /api/bookings/{id}/checkin - Check-in
exports.checkin = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();

    // Cập nhật booking status
    await pool.request()
      .input('id', sql.Int, id)
      .query(`
        UPDATE Booking
        SET Status = 'CheckedIn'
        WHERE BookingID = @id
      `);

    // Cập nhật trạng thái phòng thành Occupied
    await pool.request()
      .input('id', sql.Int, id)
      .query(`
        UPDATE Room
        SET Status = 'Occupied',
            LastUpdated = GETDATE()
        WHERE RoomID = (SELECT RoomID FROM Booking WHERE BookingID = @id)
      `);

    res.json({ message: "Check-in thành công" });
  } catch (err) {
    console.error('Check-in error:', err);
    res.status(500).json({ error: err.message });
  }
};

// PATCH /api/bookings/{id}/checkout - Check-out
exports.checkout = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();

    // Cập nhật booking status
    await pool.request()
      .input('id', sql.Int, id)
      .query(`
        UPDATE Booking
        SET Status = 'CheckedOut'
        WHERE BookingID = @id
      `);

    // Cập nhật trạng thái phòng thành Cleaning
    await pool.request()
      .input('id', sql.Int, id)
      .query(`
        UPDATE Room
        SET Status = 'Cleaning',
            LastUpdated = GETDATE()
        WHERE RoomID = (SELECT RoomID FROM Booking WHERE BookingID = @id)
      `);

    res.json({ message: "Check-out thành công" });
  } catch (err) {
    console.error('Check-out error:', err);
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/bookings/{id} - Xóa đặt phòng
exports.delete = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();

    // Kiểm tra có invoice không
    const checkInvoice = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT COUNT(*) AS Total
        FROM Invoice
        WHERE BookingID = @id
      `);

    if (checkInvoice.recordset[0].Total > 0) {
      return res.status(400).json({
        message: "Không thể xóa đặt phòng đã có hóa đơn"
      });
    }

    await pool.request()
      .input('id', sql.Int, id)
      .query(`DELETE FROM Booking WHERE BookingID = @id`);

    res.json({ message: "Xóa đặt phòng thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/bookings/search - Tìm kiếm đặt phòng
exports.search = async (req, res) => {
  const { keyword, status, fromDate, toDate } = req.query;

  try {
    const pool = getPool();
    let query = `
      SELECT 
        b.BookingID, b.CheckInDate, b.CheckOutDate, b.BookingDate,
        b.Status, b.NumberOfGuests, b.TotalRoomCharge, b.SpecialRequests,
        c.CustomerID, c.FullName as CustomerName, c.PhoneNumber as CustomerPhone,
        c.Email as CustomerEmail,
        r.RoomID, r.RoomNumber,
        rt.TypeName as RoomType, rt.BasePrice as PricePerNight
      FROM Booking b
      INNER JOIN Customer c ON b.CustomerID = c.CustomerID
      INNER JOIN Room r ON b.RoomID = r.RoomID
      INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
      WHERE 1=1
    `;

    const request = pool.request();

    if (keyword) {
      query += ` AND (c.FullName LIKE @keyword OR c.PhoneNumber LIKE @keyword OR r.RoomNumber LIKE @keyword)`;
      request.input('keyword', sql.NVarChar, `%${keyword}%`);
    }

    if (status) {
      query += ` AND b.Status = @status`;
      request.input('status', sql.NVarChar, status);
    }

    if (fromDate) {
      query += ` AND b.CheckInDate >= @fromDate`;
      request.input('fromDate', sql.Date, fromDate);
    }

    if (toDate) {
      query += ` AND b.CheckOutDate <= @toDate`;
      request.input('toDate', sql.Date, toDate);
    }

    query += ` ORDER BY b.BookingDate DESC`;

    const result = await request.query(query);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/bookings/today - Lấy booking hôm nay
exports.getToday = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request()
      .query(`
        SELECT 
          b.BookingID, b.CheckInDate, b.CheckOutDate, b.BookingDate,
          b.Status, b.NumberOfGuests, b.TotalRoomCharge, b.SpecialRequests,
          c.CustomerID, c.FullName as CustomerName, c.PhoneNumber as CustomerPhone,
          c.Email as CustomerEmail, c.IDCardNumber,
          r.RoomID, r.RoomNumber,
          rt.TypeName as RoomType, rt.BasePrice as PricePerNight
        FROM Booking b
        INNER JOIN Customer c ON b.CustomerID = c.CustomerID
        INNER JOIN Room r ON b.RoomID = r.RoomID
        INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
        WHERE CAST(b.CheckInDate AS DATE) = CAST(GETDATE() AS DATE)
        ORDER BY b.CheckInDate
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Get today bookings error:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET /api/bookings/upcoming - Lấy booking sắp tới
exports.getUpcoming = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request()
      .query(`
        SELECT 
          b.BookingID, b.CheckInDate, b.CheckOutDate, b.BookingDate,
          b.Status, b.NumberOfGuests, b.TotalRoomCharge, b.SpecialRequests,
          c.CustomerID, c.FullName as CustomerName, c.PhoneNumber as CustomerPhone,
          c.Email as CustomerEmail,
          r.RoomID, r.RoomNumber,
          rt.TypeName as RoomType, rt.BasePrice as PricePerNight
        FROM Booking b
        INNER JOIN Customer c ON b.CustomerID = c.CustomerID
        INNER JOIN Room r ON b.RoomID = r.RoomID
        INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
        WHERE b.CheckInDate > GETDATE()
        AND b.Status NOT IN ('Cancelled', 'Completed')
        ORDER BY b.CheckInDate
      `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/bookings/by-customer/{customerId} - Lấy booking theo khách
exports.getByCustomer = async (req, res) => {
  const { customerId } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('customerId', sql.Int, customerId)
      .query(`
        SELECT 
          b.BookingID, b.CheckInDate, b.CheckOutDate, b.BookingDate,
          b.Status, b.TotalRoomCharge, b.NumberOfGuests, b.SpecialRequests,
          c.FullName as CustomerName, c.PhoneNumber as CustomerPhone,
          c.Email as CustomerEmail,
          r.RoomNumber,
          rt.TypeName as RoomType, rt.BasePrice as PricePerNight
        FROM Booking b
        INNER JOIN Customer c ON b.CustomerID = c.CustomerID
        INNER JOIN Room r ON b.RoomID = r.RoomID
        INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
        WHERE b.CustomerID = @customerId
        ORDER BY b.BookingDate DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/bookings/by-room/{roomId} - Lấy booking theo phòng
exports.getByRoom = async (req, res) => {
  const { roomId } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('roomId', sql.Int, roomId)
      .query(`
        SELECT 
          b.BookingID, b.CheckInDate, b.CheckOutDate, b.BookingDate,
          b.Status, b.TotalRoomCharge, b.NumberOfGuests, b.SpecialRequests,
          c.FullName as CustomerName, c.PhoneNumber as CustomerPhone,
          c.Email as CustomerEmail
        FROM Booking b
        INNER JOIN Customer c ON b.CustomerID = c.CustomerID
        WHERE b.RoomID = @roomId
        ORDER BY b.BookingDate DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/bookings/by-status/{status} - Lấy booking theo trạng thái
exports.getByStatus = async (req, res) => {
  const { status } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('status', sql.NVarChar, status)
      .query(`
        SELECT 
          b.BookingID, b.CheckInDate, b.CheckOutDate, b.BookingDate,
          b.Status, b.TotalRoomCharge, b.NumberOfGuests, b.SpecialRequests,
          c.CustomerID, c.FullName as CustomerName, c.PhoneNumber as CustomerPhone,
          c.Email as CustomerEmail, c.IDCardNumber,
          r.RoomID, r.RoomNumber,
          rt.TypeName as RoomType, rt.BasePrice as PricePerNight
        FROM Booking b
        INNER JOIN Customer c ON b.CustomerID = c.CustomerID
        INNER JOIN Room r ON b.RoomID = r.RoomID
        INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
        WHERE b.Status = @status
        ORDER BY b.BookingDate DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Get by status error:', err);
    res.status(500).json({ error: err.message });
  }
};