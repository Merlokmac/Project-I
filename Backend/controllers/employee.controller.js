const { getPool, sql } = require("../config/db");

// GET /api/employees 
exports.getAll = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request().query(`
      SELECT 
        e.EmployeeID, e.FullName, e.PhoneNumber, e.Email, 
        e.HireDate, e.IsActive, e.AccountID,
        a.Username,
        r.RoleName
      FROM Employee e
      LEFT JOIN Account a ON e.AccountID = a.AccountID
      LEFT JOIN Role r ON a.RoleID = r.RoleID
      ORDER BY e.EmployeeID DESC
    `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/employees/{id} 
exports.getById = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          e.EmployeeID, e.FullName, e.PhoneNumber, e.Email, 
          e.HireDate, e.IsActive, e.AccountID,
          a.Username, a.IsActive as AccountIsActive,
          r.RoleID, r.RoleName
        FROM Employee e
        LEFT JOIN Account a ON e.AccountID = a.AccountID
        LEFT JOIN Role r ON a.RoleID = r.RoleID
        WHERE e.EmployeeID = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy nhân viên" });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/employees 
exports.create = async (req, res) => {
  const { FullName, PhoneNumber, Email, AccountID, HireDate } = req.body;

  if (!FullName) {
    return res.status(400).json({ message: "Thiếu họ tên nhân viên" });
  }

  try {
    const pool = getPool();

    if (AccountID) {
      const checkAccount = await pool.request()
        .input('AccountID', sql.Int, AccountID)
        .query(`SELECT 1 FROM Employee WHERE AccountID = @AccountID`);

      if (checkAccount.recordset.length > 0) {
        return res.status(400).json({ message: "AccountID đã được sử dụng" });
      }
    }

    const result = await pool.request()
      .input('FullName', sql.NVarChar, FullName)
      .input('PhoneNumber', sql.NVarChar, PhoneNumber || null)
      .input('Email', sql.NVarChar, Email || null)
      .input('AccountID', sql.Int, AccountID || null)
      .input('HireDate', sql.Date, HireDate || new Date())
      .query(`
        INSERT INTO Employee (FullName, PhoneNumber, Email, AccountID, HireDate, IsActive)
        OUTPUT INSERTED.EmployeeID
        VALUES (@FullName, @PhoneNumber, @Email, @AccountID, @HireDate, 1)
      `);

    const EmployeeID = result.recordset[0].EmployeeID;

    res.json({ 
      message: "Thêm nhân viên thành công", 
      EmployeeID 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/employees/{id}
exports.update = async (req, res) => {
  const { id } = req.params;
  const { FullName, PhoneNumber, Email, HireDate } = req.body;

  if (!FullName) {
    return res.status(400).json({ message: "Thiếu họ tên nhân viên" });
  }

  try {
    const pool = getPool();

    await pool.request()
      .input('id', sql.Int, id)
      .input('FullName', sql.NVarChar, FullName)
      .input('PhoneNumber', sql.NVarChar, PhoneNumber || null)
      .input('Email', sql.NVarChar, Email || null)
      .input('HireDate', sql.Date, HireDate)
      .query(`
        UPDATE Employee
        SET FullName = @FullName,
            PhoneNumber = @PhoneNumber,
            Email = @Email,
            HireDate = @HireDate
        WHERE EmployeeID = @id
      `);

    res.json({ message: "Cập nhật nhân viên thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /api/employees/{id}/status \
exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const { IsActive } = req.body;

  if (IsActive === undefined) {
    return res.status(400).json({ message: "Thiếu trạng thái IsActive" });
  }

  try {
    const pool = getPool();

    await pool.request()
      .input('id', sql.Int, id)
      .input('IsActive', sql.Bit, IsActive)
      .query(`
        UPDATE Employee
        SET IsActive = @IsActive
        WHERE EmployeeID = @id
      `);

    res.json({ 
      message: `${IsActive ? 'Kích hoạt' : 'Vô hiệu hóa'} nhân viên thành công` 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/employees/{id} 
exports.delete = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();

    const checkBooking = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT COUNT(*) AS Total
        FROM Booking
        WHERE CreatedByEmployeeID = @id
      `);

    if (checkBooking.recordset[0].Total > 0) {
      return res.status(400).json({
        message: "Không thể xóa nhân viên đã tạo booking"
      });
    }

    await pool.request()
      .input('id', sql.Int, id)
      .query(`DELETE FROM Employee WHERE EmployeeID = @id`);

    res.json({ message: "Xóa nhân viên thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/employees/search 
exports.search = async (req, res) => {
  const { keyword, isActive } = req.query;

  try {
    const pool = getPool();
    let query = `
      SELECT 
        e.EmployeeID, e.FullName, e.PhoneNumber, e.Email, 
        e.HireDate, e.IsActive, e.AccountID,
        a.Username,
        r.RoleName
      FROM Employee e
      LEFT JOIN Account a ON e.AccountID = a.AccountID
      LEFT JOIN Role r ON a.RoleID = r.RoleID
      WHERE 1=1
    `;

    const request = pool.request();

    if (keyword) {
      query += ` AND (e.FullName LIKE @keyword OR e.PhoneNumber LIKE @keyword OR e.Email LIKE @keyword)`;
      request.input('keyword', sql.NVarChar, `%${keyword}%`);
    }

    if (isActive !== undefined) {
      query += ` AND e.IsActive = @isActive`;
      request.input('isActive', sql.Bit, isActive === 'true' || isActive === '1');
    }

    query += ` ORDER BY e.EmployeeID DESC`;

    const result = await request.query(query);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};