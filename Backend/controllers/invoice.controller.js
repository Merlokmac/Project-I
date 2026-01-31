const { getPool, sql } = require("../config/db");

// Lấy danh sách hóa đơn
exports.getAll = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request().query(`
      SELECT 
        i.InvoiceID,
        i.BookingID,
        i.TotalAmount,
        i.PaymentStatus,
        i.PaymentMethod,
        i.PaymentDate,
        i.CreatedAt,
        b.CheckInDate,
        b.CheckOutDate,
        c.FullName as CustomerName,
        c.Email as CustomerEmail,
        c.PhoneNumber as CustomerPhone,
        r.RoomNumber
      FROM Invoice i
      LEFT JOIN Booking b ON i.BookingID = b.BookingID
      LEFT JOIN Customer c ON b.CustomerID = c.CustomerID
      LEFT JOIN Room r ON b.RoomID = r.RoomID
      ORDER BY i.CreatedAt DESC
    `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lấy chi tiết hóa đơn
exports.getById = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          i.*,
          b.CheckInDate,
          b.CheckOutDate,
          b.RoomID,
          c.CustomerID,
          c.FullName as CustomerName,
          c.Email as CustomerEmail,
          c.PhoneNumber as CustomerPhone,
          c.Address as CustomerAddress,
          r.RoomNumber,
          r.RoomType,
          r.PricePerNight
        FROM Invoice i
        LEFT JOIN Booking b ON i.BookingID = b.BookingID
        LEFT JOIN Customer c ON b.CustomerID = c.CustomerID
        LEFT JOIN Room r ON b.RoomID = r.RoomID
        WHERE i.InvoiceID = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy hóa đơn" });
    }

    // Lấy chi tiết dịch vụ
    const servicesResult = await pool.request()
      .input('bookingId', sql.Int, result.recordset[0].BookingID)
      .query(`
        SELECT 
          bs.*,
          s.ServiceName,
          s.Price as ServicePrice
        FROM BookingService bs
        LEFT JOIN Service s ON bs.ServiceID = s.ServiceID
        WHERE bs.BookingID = @bookingId
      `);

    const invoice = result.recordset[0];
    invoice.Services = servicesResult.recordset;

    res.json(invoice);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Tạo hóa đơn
exports.create = async (req, res) => {
  const { BookingID, TotalAmount, PaymentStatus, Notes } = req.body;

  if (!BookingID || !TotalAmount) {
    return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });
  }

  try {
    const pool = getPool();

    // Kiểm tra booking có tồn tại không
    const bookingCheck = await pool.request()
      .input('BookingID', sql.Int, BookingID)
      .query(`SELECT BookingID FROM Booking WHERE BookingID = @BookingID`);

    if (bookingCheck.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy đặt phòng" });
    }

    // Kiểm tra xem đã có hóa đơn chưa
    const invoiceCheck = await pool.request()
      .input('BookingID', sql.Int, BookingID)
      .query(`SELECT InvoiceID FROM Invoice WHERE BookingID = @BookingID`);

    if (invoiceCheck.recordset.length > 0) {
      return res.status(400).json({ message: "Đặt phòng này đã có hóa đơn" });
    }

    const result = await pool.request()
      .input('BookingID', sql.Int, BookingID)
      .input('TotalAmount', sql.Decimal(10, 2), TotalAmount)
      .input('PaymentStatus', sql.NVarChar, PaymentStatus || 'Unpaid')
      .input('Notes', sql.NVarChar, Notes || null)
      .query(`
        INSERT INTO Invoice (BookingID, TotalAmount, PaymentStatus, Notes, CreatedAt)
        OUTPUT INSERTED.InvoiceID
        VALUES (@BookingID, @TotalAmount, @PaymentStatus, @Notes, GETDATE())
      `);

    const InvoiceID = result.recordset[0].InvoiceID;

    res.json({ 
      message: "Tạo hóa đơn thành công", 
      InvoiceID 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Cập nhật hóa đơn
exports.update = async (req, res) => {
  const { id } = req.params;
  const { TotalAmount, PaymentStatus, PaymentMethod, Notes } = req.body;

  try {
    const pool = getPool();

    await pool.request()
      .input('id', sql.Int, id)
      .input('TotalAmount', sql.Decimal(10, 2), TotalAmount)
      .input('PaymentStatus', sql.NVarChar, PaymentStatus)
      .input('PaymentMethod', sql.NVarChar, PaymentMethod)
      .input('Notes', sql.NVarChar, Notes)
      .query(`
        UPDATE Invoice
        SET TotalAmount = @TotalAmount,
            PaymentStatus = @PaymentStatus,
            PaymentMethod = @PaymentMethod,
            Notes = @Notes
        WHERE InvoiceID = @id
      `);

    res.json({ message: "Cập nhật hóa đơn thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Xóa hóa đơn
exports.delete = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();

    await pool.request()
      .input('id', sql.Int, id)
      .query(`DELETE FROM Invoice WHERE InvoiceID = @id`);

    res.json({ message: "Xóa hóa đơn thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lấy hóa đơn theo booking
exports.getByBooking = async (req, res) => {
  const { bookingId } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('bookingId', sql.Int, bookingId)
      .query(`
        SELECT 
          i.*,
          b.CheckInDate,
          b.CheckOutDate,
          c.FullName as CustomerName,
          r.RoomNumber
        FROM Invoice i
        LEFT JOIN Booking b ON i.BookingID = b.BookingID
        LEFT JOIN Customer c ON b.CustomerID = c.CustomerID
        LEFT JOIN Room r ON b.RoomID = r.RoomID
        WHERE i.BookingID = @bookingId
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy hóa đơn" });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Thanh toán hóa đơn
exports.payment = async (req, res) => {
  const { id } = req.params;
  const { PaymentMethod, PaymentDate } = req.body;

  if (!PaymentMethod) {
    return res.status(400).json({ message: "Thiếu phương thức thanh toán" });
  }

  try {
    const pool = getPool();

    await pool.request()
      .input('id', sql.Int, id)
      .input('PaymentMethod', sql.NVarChar, PaymentMethod)
      .input('PaymentDate', sql.DateTime, PaymentDate || new Date())
      .query(`
        UPDATE Invoice
        SET PaymentStatus = 'Paid',
            PaymentMethod = @PaymentMethod,
            PaymentDate = @PaymentDate
        WHERE InvoiceID = @id
      `);

    // Cập nhật trạng thái booking
    await pool.request()
      .input('id', sql.Int, id)
      .query(`
        UPDATE Booking
        SET Status = 'Completed'
        WHERE BookingID = (SELECT BookingID FROM Invoice WHERE InvoiceID = @id)
      `);

    res.json({ message: "Thanh toán thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// In hóa đơn
exports.print = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          i.*,
          b.CheckInDate,
          b.CheckOutDate,
          b.RoomID,
          c.FullName as CustomerName,
          c.Email as CustomerEmail,
          c.PhoneNumber as CustomerPhone,
          c.Address as CustomerAddress,
          r.RoomNumber,
          r.RoomType,
          r.PricePerNight
        FROM Invoice i
        LEFT JOIN Booking b ON i.BookingID = b.BookingID
        LEFT JOIN Customer c ON b.CustomerID = c.CustomerID
        LEFT JOIN Room r ON b.RoomID = r.RoomID
        WHERE i.InvoiceID = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy hóa đơn" });
    }

    // Lấy chi tiết dịch vụ
    const servicesResult = await pool.request()
      .input('bookingId', sql.Int, result.recordset[0].BookingID)
      .query(`
        SELECT 
          bs.*,
          s.ServiceName,
          s.Price as ServicePrice
        FROM BookingService bs
        LEFT JOIN Service s ON bs.ServiceID = s.ServiceID
        WHERE bs.BookingID = @bookingId
      `);

    const invoice = result.recordset[0];
    invoice.Services = servicesResult.recordset;

    res.json(invoice);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Tìm kiếm hóa đơn
exports.search = async (req, res) => {
  const { keyword, status, fromDate, toDate } = req.query;

  try {
    const pool = getPool();
    let query = `
      SELECT 
        i.*,
        c.FullName as CustomerName,
        r.RoomNumber
      FROM Invoice i
      LEFT JOIN Booking b ON i.BookingID = b.BookingID
      LEFT JOIN Customer c ON b.CustomerID = c.CustomerID
      LEFT JOIN Room r ON b.RoomID = r.RoomID
      WHERE 1=1
    `;

    const request = pool.request();

    if (keyword) {
      query += ` AND (c.FullName LIKE @keyword OR r.RoomNumber LIKE @keyword OR i.InvoiceID LIKE @keyword)`;
      request.input('keyword', sql.NVarChar, `%${keyword}%`);
    }

    if (status) {
      query += ` AND i.PaymentStatus = @status`;
      request.input('status', sql.NVarChar, status);
    }

    if (fromDate) {
      query += ` AND i.CreatedAt >= @fromDate`;
      request.input('fromDate', sql.DateTime, fromDate);
    }

    if (toDate) {
      query += ` AND i.CreatedAt <= @toDate`;
      request.input('toDate', sql.DateTime, toDate);
    }

    query += ` ORDER BY i.CreatedAt DESC`;

    const result = await request.query(query);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lấy hóa đơn chưa thanh toán
exports.getUnpaid = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request()
      .query(`
        SELECT 
          i.*,
          b.CheckInDate,
          b.CheckOutDate,
          c.FullName as CustomerName,
          c.PhoneNumber as CustomerPhone,
          r.RoomNumber
        FROM Invoice i
        LEFT JOIN Booking b ON i.BookingID = b.BookingID
        LEFT JOIN Customer c ON b.CustomerID = c.CustomerID
        LEFT JOIN Room r ON b.RoomID = r.RoomID
        WHERE i.PaymentStatus = 'Unpaid'
        ORDER BY i.CreatedAt DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lấy hóa đơn theo khách hàng
exports.getByCustomer = async (req, res) => {
  const { customerId } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('customerId', sql.Int, customerId)
      .query(`
        SELECT 
          i.*,
          b.CheckInDate,
          b.CheckOutDate,
          r.RoomNumber,
          r.RoomType
        FROM Invoice i
        LEFT JOIN Booking b ON i.BookingID = b.BookingID
        LEFT JOIN Room r ON b.RoomID = r.RoomID
        WHERE b.CustomerID = @customerId
        ORDER BY i.CreatedAt DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
