const { getPool, sql } = require("../config/db");
const bcrypt = require('bcrypt');

// GET /api/customers - Lấy danh sách khách hàng 
exports.getAll = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request().query(`
      SELECT 
        c.CustomerID, c.FullName, c.IDCardNumber, c.PhoneNumber, 
        c.Email, c.DateOfBirth, c.Address, c.CreatedDate, c.AccountID,
        a.Username,
        e.FullName as CreatedByEmployee
      FROM Customer c
      LEFT JOIN Account a ON c.AccountID = a.AccountID
      LEFT JOIN Employee e ON c.CreatedByEmployeeID = e.EmployeeID
      ORDER BY c.CustomerID DESC
    `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/customers/{id} - Lấy chi tiết khách hàng
exports.getById = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          c.CustomerID, c.FullName, c.IDCardNumber, c.PhoneNumber, 
          c.Email, c.DateOfBirth, c.Address, c.CreatedDate, c.AccountID,
          a.Username,
          e.FullName as CreatedByEmployee
        FROM Customer c
        LEFT JOIN Account a ON c.AccountID = a.AccountID
        LEFT JOIN Employee e ON c.CreatedByEmployeeID = e.EmployeeID
        WHERE c.CustomerID = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy khách hàng" });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/customers - Thêm khách hàng mới
exports.create = async (req, res) => {
  const { 
    FullName, IDCardNumber, PhoneNumber, Email, 
    DateOfBirth, Address, CreatedByEmployeeID 
  } = req.body;

  if (!FullName || !PhoneNumber) {
    return res.status(400).json({ message: "Thiếu họ tên và số điện thoại" });
  }

  try {
    const pool = getPool();

    // Kiểm tra CMND/CCCD trùng
    if (IDCardNumber) {
      const checkID = await pool.request()
        .input('IDCardNumber', sql.NVarChar, IDCardNumber)
        .query(`SELECT 1 FROM Customer WHERE IDCardNumber = @IDCardNumber`);

      if (checkID.recordset.length > 0) {
        return res.status(400).json({ message: "Số CMND/CCCD đã tồn tại" });
      }
    }

    const result = await pool.request()
      .input('FullName', sql.NVarChar, FullName)
      .input('IDCardNumber', sql.NVarChar, IDCardNumber || null)
      .input('PhoneNumber', sql.NVarChar, PhoneNumber)
      .input('Email', sql.NVarChar, Email || null)
      .input('DateOfBirth', sql.Date, DateOfBirth || null)
      .input('Address', sql.NVarChar, Address || null)
      .input('CreatedByEmployeeID', sql.Int, CreatedByEmployeeID || null)
      .query(`
        INSERT INTO Customer (
          FullName, IDCardNumber, PhoneNumber, Email, 
          DateOfBirth, Address, CreatedByEmployeeID
        )
        OUTPUT INSERTED.CustomerID
        VALUES (
          @FullName, @IDCardNumber, @PhoneNumber, @Email, 
          @DateOfBirth, @Address, @CreatedByEmployeeID
        )
      `);

    const CustomerID = result.recordset[0].CustomerID;

    res.json({ 
      message: "Thêm khách hàng thành công", 
      CustomerID 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/customers/register - Đăng ký tài khoản khách hàng
exports.register = async (req, res) => {
  const { 
    FullName, IDCardNumber, PhoneNumber, Email, 
    DateOfBirth, Address, Username, Password 
  } = req.body;

  if (!FullName || !PhoneNumber || !Username || !Password) {
    return res.status(400).json({ 
      message: "Thiếu thông tin bắt buộc (họ tên, SĐT, username, password)" 
    });
  }

  try {
    const pool = getPool();

    // Kiểm tra username đã tồn tại
    const checkUser = await pool.request()
      .input('Username', sql.NVarChar, Username)
      .query(`SELECT 1 FROM Account WHERE Username = @Username`);

    if (checkUser.recordset.length > 0) {
      return res.status(400).json({ message: "Tên đăng nhập đã tồn tại" });
    }

    // Kiểm tra CMND/CCCD trùng
    if (IDCardNumber) {
      const checkID = await pool.request()
        .input('IDCardNumber', sql.NVarChar, IDCardNumber)
        .query(`SELECT 1 FROM Customer WHERE IDCardNumber = @IDCardNumber`);

      if (checkID.recordset.length > 0) {
        return res.status(400).json({ message: "Số CMND/CCCD đã tồn tại" });
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(Password, 10);

    // Lấy RoleID của Customer (giả sử RoleName = 'Customer')
    const roleResult = await pool.request()
      .query(`SELECT RoleID FROM Role WHERE RoleName = 'Customer'`);

    const roleID = roleResult.recordset.length > 0 ? roleResult.recordset[0].RoleID : 3;

    // Tạo Account
    const accountResult = await pool.request()
      .input('Username', sql.NVarChar, Username)
      .input('Password', sql.NVarChar, hashedPassword)
      .input('RoleID', sql.Int, roleID)
      .query(`
        INSERT INTO Account (Username, Password, RoleID, IsActive)
        OUTPUT INSERTED.AccountID
        VALUES (@Username, @Password, @RoleID, 1)
      `);

    const AccountID = accountResult.recordset[0].AccountID;

    // Tạo Customer
    const customerResult = await pool.request()
      .input('FullName', sql.NVarChar, FullName)
      .input('IDCardNumber', sql.NVarChar, IDCardNumber || null)
      .input('PhoneNumber', sql.NVarChar, PhoneNumber)
      .input('Email', sql.NVarChar, Email || null)
      .input('DateOfBirth', sql.Date, DateOfBirth || null)
      .input('Address', sql.NVarChar, Address || null)
      .input('AccountID', sql.Int, AccountID)
      .query(`
        INSERT INTO Customer (
          FullName, IDCardNumber, PhoneNumber, Email, 
          DateOfBirth, Address, AccountID
        )
        OUTPUT INSERTED.CustomerID
        VALUES (
          @FullName, @IDCardNumber, @PhoneNumber, @Email, 
          @DateOfBirth, @Address, @AccountID
        )
      `);

    const CustomerID = customerResult.recordset[0].CustomerID;

    res.json({ 
      message: "Đăng ký tài khoản thành công", 
      CustomerID,
      Username 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/customers/{id} - Cập nhật thông tin khách hàng
exports.update = async (req, res) => {
  const { id } = req.params;
  const { 
    FullName, IDCardNumber, PhoneNumber, Email, 
    DateOfBirth, Address 
  } = req.body;

  if (!FullName || !PhoneNumber) {
    return res.status(400).json({ message: "Thiếu họ tên và số điện thoại" });
  }

  try {
    const pool = getPool();

    // Kiểm tra CMND/CCCD trùng (ngoại trừ chính nó)
    if (IDCardNumber) {
      const checkID = await pool.request()
        .input('IDCardNumber', sql.NVarChar, IDCardNumber)
        .input('id', sql.Int, id)
        .query(`
          SELECT 1 FROM Customer 
          WHERE IDCardNumber = @IDCardNumber AND CustomerID != @id
        `);

      if (checkID.recordset.length > 0) {
        return res.status(400).json({ message: "Số CMND/CCCD đã tồn tại" });
      }
    }

    await pool.request()
      .input('id', sql.Int, id)
      .input('FullName', sql.NVarChar, FullName)
      .input('IDCardNumber', sql.NVarChar, IDCardNumber || null)
      .input('PhoneNumber', sql.NVarChar, PhoneNumber)
      .input('Email', sql.NVarChar, Email || null)
      .input('DateOfBirth', sql.Date, DateOfBirth || null)
      .input('Address', sql.NVarChar, Address || null)
      .query(`
        UPDATE Customer
        SET FullName = @FullName,
            IDCardNumber = @IDCardNumber,
            PhoneNumber = @PhoneNumber,
            Email = @Email,
            DateOfBirth = @DateOfBirth,
            Address = @Address
        WHERE CustomerID = @id
      `);

    res.json({ message: "Cập nhật khách hàng thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/customers/{id} - Xóa khách hàng
exports.delete = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();

    // Kiểm tra có booking không
    const checkBooking = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT COUNT(*) AS Total
        FROM Booking
        WHERE CustomerID = @id
      `);

    if (checkBooking.recordset[0].Total > 0) {
      return res.status(400).json({
        message: "Không thể xóa khách hàng đã có booking"
      });
    }

    await pool.request()
      .input('id', sql.Int, id)
      .query(`DELETE FROM Customer WHERE CustomerID = @id`);

    res.json({ message: "Xóa khách hàng thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/customers/search - Tìm kiếm khách hàng (UC009)
exports.search = async (req, res) => {
  const { keyword } = req.query;

  try {
    const pool = getPool();
    let query = `
      SELECT 
        c.CustomerID, c.FullName, c.IDCardNumber, c.PhoneNumber, 
        c.Email, c.DateOfBirth, c.Address, c.CreatedDate, c.AccountID,
        a.Username,
        e.FullName as CreatedByEmployee
      FROM Customer c
      LEFT JOIN Account a ON c.AccountID = a.AccountID
      LEFT JOIN Employee e ON c.CreatedByEmployeeID = e.EmployeeID
      WHERE 1=1
    `;

    const request = pool.request();

    if (keyword) {
      query += ` AND (
        c.FullName LIKE @keyword OR 
        c.PhoneNumber LIKE @keyword OR 
        c.Email LIKE @keyword OR 
        c.IDCardNumber LIKE @keyword
      )`;
      request.input('keyword', sql.NVarChar, `%${keyword}%`);
    }

    query += ` ORDER BY c.CustomerID DESC`;

    const result = await request.query(query);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/customers/{id}/bookings - Lấy lịch sử đặt phòng của khách
exports.getBookings = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          b.BookingID, b.CheckInDate, b.CheckOutDate, b.BookingDate,
          b.Status, b.TotalRoomCharge, b.NumberOfGuests,
          r.RoomNumber,
          rt.TypeName as RoomType,
          e.FullName as CreatedByEmployee
        FROM Booking b
        INNER JOIN Room r ON b.RoomID = r.RoomID
        INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
        LEFT JOIN Employee e ON b.CreatedByEmployeeID = e.EmployeeID
        WHERE b.CustomerID = @id
        ORDER BY b.BookingDate DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};