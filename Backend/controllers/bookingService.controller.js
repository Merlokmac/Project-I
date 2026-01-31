const { getPool, sql } = require("../config/db");

// Lấy dịch vụ của một booking
exports.getByBooking = async (req, res) => {
  const { bookingId } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('bookingId', sql.Int, bookingId)
      .query(`
        SELECT 
          bs.BookingServiceID,
          bs.BookingID,
          bs.ServiceID,
          bs.Quantity,
          bs.TotalPrice,
          bs.CreatedAt,
          s.ServiceName,
          s.Description,
          s.Price as ServicePrice
        FROM BookingService bs
        LEFT JOIN Service s ON bs.ServiceID = s.ServiceID
        WHERE bs.BookingID = @bookingId
      `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lấy chi tiết booking service
exports.getById = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          bs.*,
          s.ServiceName,
          s.Description,
          s.Price as ServicePrice,
          b.BookingID,
          b.CustomerID,
          c.FullName as CustomerName
        FROM BookingService bs
        LEFT JOIN Service s ON bs.ServiceID = s.ServiceID
        LEFT JOIN Booking b ON bs.BookingID = b.BookingID
        LEFT JOIN Customer c ON b.CustomerID = c.CustomerID
        WHERE bs.BookingServiceID = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy dịch vụ booking" });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Thêm dịch vụ vào booking
exports.create = async (req, res) => {
  const { BookingID, ServiceID, Quantity } = req.body;

  if (!BookingID || !ServiceID || !Quantity) {
    return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });
  }

  try {
    const pool = getPool();

    // Lấy giá dịch vụ
    const serviceResult = await pool.request()
      .input('ServiceID', sql.Int, ServiceID)
      .query(`SELECT Price FROM Service WHERE ServiceID = @ServiceID`);

    if (serviceResult.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy dịch vụ" });
    }

    const servicePrice = serviceResult.recordset[0].Price;
    const totalPrice = servicePrice * Quantity;

    // Kiểm tra xem dịch vụ đã tồn tại trong booking chưa
    const existingService = await pool.request()
      .input('BookingID', sql.Int, BookingID)
      .input('ServiceID', sql.Int, ServiceID)
      .query(`
        SELECT BookingServiceID, Quantity 
        FROM BookingService 
        WHERE BookingID = @BookingID AND ServiceID = @ServiceID
      `);

    if (existingService.recordset.length > 0) {
      // Cập nhật số lượng nếu đã tồn tại
      const currentQuantity = existingService.recordset[0].Quantity;
      const newQuantity = currentQuantity + Quantity;
      const newTotalPrice = servicePrice * newQuantity;

      await pool.request()
        .input('id', sql.Int, existingService.recordset[0].BookingServiceID)
        .input('Quantity', sql.Int, newQuantity)
        .input('TotalPrice', sql.Decimal(10, 2), newTotalPrice)
        .query(`
          UPDATE BookingService
          SET Quantity = @Quantity, TotalPrice = @TotalPrice
          WHERE BookingServiceID = @id
        `);

      return res.json({ 
        message: "Cập nhật số lượng dịch vụ thành công",
        BookingServiceID: existingService.recordset[0].BookingServiceID
      });
    }

    // Thêm mới dịch vụ
    const result = await pool.request()
      .input('BookingID', sql.Int, BookingID)
      .input('ServiceID', sql.Int, ServiceID)
      .input('Quantity', sql.Int, Quantity)
      .input('TotalPrice', sql.Decimal(10, 2), totalPrice)
      .query(`
        INSERT INTO BookingService (BookingID, ServiceID, Quantity, TotalPrice, CreatedAt)
        OUTPUT INSERTED.BookingServiceID
        VALUES (@BookingID, @ServiceID, @Quantity, @TotalPrice, GETDATE())
      `);

    const BookingServiceID = result.recordset[0].BookingServiceID;

    // Cập nhật tổng tiền booking
    await pool.request()
      .input('BookingID', sql.Int, BookingID)
      .query(`
        UPDATE Booking
        SET TotalPrice = (
          SELECT b.TotalPrice + ISNULL(SUM(bs.TotalPrice), 0)
          FROM Booking b
          LEFT JOIN BookingService bs ON b.BookingID = bs.BookingID
          WHERE b.BookingID = @BookingID
          GROUP BY b.TotalPrice
        )
        WHERE BookingID = @BookingID
      `);

    res.json({ 
      message: "Thêm dịch vụ thành công", 
      BookingServiceID 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Cập nhật số lượng dịch vụ
exports.update = async (req, res) => {
  const { id } = req.params;
  const { Quantity } = req.body;

  if (!Quantity || Quantity < 1) {
    return res.status(400).json({ message: "Số lượng không hợp lệ" });
  }

  try {
    const pool = getPool();

    // Lấy thông tin booking service
    const bookingServiceResult = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT bs.BookingID, bs.ServiceID, s.Price
        FROM BookingService bs
        LEFT JOIN Service s ON bs.ServiceID = s.ServiceID
        WHERE bs.BookingServiceID = @id
      `);

    if (bookingServiceResult.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy dịch vụ booking" });
    }

    const { BookingID, ServiceID, Price } = bookingServiceResult.recordset[0];
    const newTotalPrice = Price * Quantity;

    // Cập nhật số lượng và tổng tiền
    await pool.request()
      .input('id', sql.Int, id)
      .input('Quantity', sql.Int, Quantity)
      .input('TotalPrice', sql.Decimal(10, 2), newTotalPrice)
      .query(`
        UPDATE BookingService
        SET Quantity = @Quantity, TotalPrice = @TotalPrice
        WHERE BookingServiceID = @id
      `);

    // Cập nhật tổng tiền booking
    await pool.request()
      .input('BookingID', sql.Int, BookingID)
      .query(`
        UPDATE Booking
        SET TotalPrice = (
          SELECT ISNULL(SUM(bs.TotalPrice), 0) + r.PricePerNight * DATEDIFF(day, b.CheckInDate, b.CheckOutDate)
          FROM Booking b
          LEFT JOIN BookingService bs ON b.BookingID = bs.BookingID
          LEFT JOIN Room r ON b.RoomID = r.RoomID
          WHERE b.BookingID = @BookingID
          GROUP BY r.PricePerNight, b.CheckInDate, b.CheckOutDate
        )
        WHERE BookingID = @BookingID
      `);

    res.json({ message: "Cập nhật số lượng dịch vụ thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Xóa dịch vụ khỏi booking
exports.delete = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();

    // Lấy BookingID trước khi xóa
    const bookingServiceResult = await pool.request()
      .input('id', sql.Int, id)
      .query(`SELECT BookingID FROM BookingService WHERE BookingServiceID = @id`);

    if (bookingServiceResult.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy dịch vụ booking" });
    }

    const BookingID = bookingServiceResult.recordset[0].BookingID;

    // Xóa dịch vụ
    await pool.request()
      .input('id', sql.Int, id)
      .query(`DELETE FROM BookingService WHERE BookingServiceID = @id`);

    // Cập nhật lại tổng tiền booking
    await pool.request()
      .input('BookingID', sql.Int, BookingID)
      .query(`
        UPDATE Booking
        SET TotalPrice = (
          SELECT ISNULL(SUM(bs.TotalPrice), 0) + r.PricePerNight * DATEDIFF(day, b.CheckInDate, b.CheckOutDate)
          FROM Booking b
          LEFT JOIN BookingService bs ON b.BookingID = bs.BookingID
          LEFT JOIN Room r ON b.RoomID = r.RoomID
          WHERE b.BookingID = @BookingID
          GROUP BY r.PricePerNight, b.CheckInDate, b.CheckOutDate
        )
        WHERE BookingID = @BookingID
      `);

    res.json({ message: "Xóa dịch vụ thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
