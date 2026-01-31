const { getPool, sql } = require("../config/db");

// ================= LẤY DANH SÁCH DỊCH VỤ =================
exports.getAll = async (req, res) => {
  const { isActive } = req.query;

  try {
    const pool = getPool();
    let query = `
      SELECT 
        s.ServiceID,
        s.ServiceName,
        s.Price,
        s.Unit,
        s.Description,
        s.IsActive,
        COUNT(bs.BookingServiceID) AS UsageCount,
        COALESCE(SUM(bs.TotalPrice), 0) AS TotalRevenue
      FROM Service s
      LEFT JOIN BookingService bs ON s.ServiceID = bs.ServiceID
    `;

    const request = pool.request();

    // Filter theo trạng thái nếu có
    if (isActive !== undefined) {
      query += ` WHERE s.IsActive = @isActive`;
      request.input('isActive', sql.Bit, isActive === 'true' || isActive === '1');
    }

    query += `
      GROUP BY s.ServiceID, s.ServiceName, s.Price, s.Unit, s.Description, s.IsActive
      ORDER BY s.ServiceName
    `;

    const result = await request.query(query);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= LẤY DỊCH VỤ ĐANG HOẠT ĐỘNG =================
exports.getActive = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request().query(`
      SELECT 
        s.ServiceID,
        s.ServiceName,
        s.Price,
        s.Unit,
        s.Description,
        s.IsActive,
        COUNT(bs.BookingServiceID) AS UsageCount
      FROM Service s
      LEFT JOIN BookingService bs ON s.ServiceID = bs.ServiceID
      WHERE s.IsActive = 1
      GROUP BY s.ServiceID, s.ServiceName, s.Price, s.Unit, s.Description, s.IsActive
      ORDER BY s.ServiceName
    `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= LẤY CHI TIẾT DỊCH VỤ =================
exports.getById = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();

    // Lấy thông tin dịch vụ
    const serviceResult = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          s.ServiceID,
          s.ServiceName,
          s.Price,
          s.Unit,
          s.Description,
          s.IsActive,
          COUNT(bs.BookingServiceID) AS TotalUsageCount,
          COALESCE(SUM(bs.Quantity), 0) AS TotalQuantity,
          COALESCE(SUM(bs.TotalPrice), 0) AS TotalRevenue,
          COALESCE(AVG(bs.UnitPrice), 0) AS AveragePrice
        FROM Service s
        LEFT JOIN BookingService bs ON s.ServiceID = bs.ServiceID
        WHERE s.ServiceID = @id
        GROUP BY s.ServiceID, s.ServiceName, s.Price, s.Unit, s.Description, s.IsActive
      `);

    if (serviceResult.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy dịch vụ" });
    }

    // Lấy lịch sử sử dụng gần đây
    const usageHistory = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT TOP 10
          bs.BookingServiceID,
          bs.Quantity,
          bs.UnitPrice,
          bs.TotalPrice,
          bs.UsageDate,
          b.BookingID,
          c.FullName AS CustomerName,
          r.RoomNumber,
          e.FullName AS AddedByEmployee
        FROM BookingService bs
        JOIN Booking b ON bs.BookingID = b.BookingID
        JOIN Customer c ON b.CustomerID = c.CustomerID
        JOIN Room r ON b.RoomID = r.RoomID
        LEFT JOIN Employee e ON bs.AddedByEmployeeID = e.EmployeeID
        WHERE bs.ServiceID = @id
        ORDER BY bs.UsageDate DESC
      `);

    const service = serviceResult.recordset[0];
    service.RecentUsage = usageHistory.recordset;

    res.json(service);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= TÌM KIẾM DỊCH VỤ (UC017) =================
exports.search = async (req, res) => {
  const { keyword, minPrice, maxPrice, isActive } = req.query;

  if (!keyword && !minPrice && !maxPrice && isActive === undefined) {
    return res.status(400).json({ message: "Vui lòng cung cấp ít nhất một tiêu chí tìm kiếm" });
  }

  try {
    const pool = getPool();
    let query = `
      SELECT 
        s.ServiceID,
        s.ServiceName,
        s.Price,
        s.Unit,
        s.Description,
        s.IsActive,
        COUNT(bs.BookingServiceID) AS UsageCount,
        COALESCE(SUM(bs.TotalPrice), 0) AS TotalRevenue
      FROM Service s
      LEFT JOIN BookingService bs ON s.ServiceID = bs.ServiceID
      WHERE 1=1
    `;

    const request = pool.request();

    // Tìm theo keyword (tên hoặc mô tả)
    if (keyword) {
      query += ` AND (s.ServiceName LIKE @keyword OR s.Description LIKE @keyword)`;
      request.input('keyword', sql.NVarChar, `%${keyword}%`);
    }

    // Tìm theo khoảng giá
    if (minPrice) {
      query += ` AND s.Price >= @minPrice`;
      request.input('minPrice', sql.Decimal(18, 2), minPrice);
    }

    if (maxPrice) {
      query += ` AND s.Price <= @maxPrice`;
      request.input('maxPrice', sql.Decimal(18, 2), maxPrice);
    }

    // Tìm theo trạng thái
    if (isActive !== undefined) {
      query += ` AND s.IsActive = @isActive`;
      request.input('isActive', sql.Bit, isActive === 'true' || isActive === '1');
    }

    query += `
      GROUP BY s.ServiceID, s.ServiceName, s.Price, s.Unit, s.Description, s.IsActive
      ORDER BY s.ServiceName
    `;

    const result = await request.query(query);

    res.json({
      total: result.recordset.length,
      services: result.recordset
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= THÊM DỊCH VỤ MỚI (UC014) =================
exports.create = async (req, res) => {
  const { ServiceName, Price, Unit, Description } = req.body;

  // Validation
  if (!ServiceName || !Price || !Unit) {
    return res.status(400).json({ 
      message: "Thiếu thông tin bắt buộc (ServiceName, Price, Unit)" 
    });
  }

  if (Price <= 0) {
    return res.status(400).json({ message: "Giá dịch vụ phải lớn hơn 0" });
  }

  try {
    const pool = getPool();

    // Kiểm tra trùng tên dịch vụ
    const checkName = await pool.request()
      .input('ServiceName', sql.NVarChar, ServiceName)
      .query(`SELECT 1 FROM Service WHERE ServiceName = @ServiceName`);

    if (checkName.recordset.length > 0) {
      return res.status(400).json({ message: "Tên dịch vụ đã tồn tại" });
    }

    // Tạo dịch vụ mới
    const result = await pool.request()
      .input('ServiceName', sql.NVarChar, ServiceName)
      .input('Price', sql.Decimal(18, 2), Price)
      .input('Unit', sql.NVarChar, Unit)
      .input('Description', sql.NVarChar, Description || null)
      .query(`
        INSERT INTO Service (ServiceName, Price, Unit, Description, IsActive)
        OUTPUT INSERTED.ServiceID, INSERTED.ServiceName, INSERTED.Price, 
               INSERTED.Unit, INSERTED.IsActive
        VALUES (@ServiceName, @Price, @Unit, @Description, 1)
      `);

    res.status(201).json({
      message: "Tạo dịch vụ thành công",
      data: result.recordset[0]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= CẬP NHẬT DỊCH VỤ (UC015) =================
exports.update = async (req, res) => {
  const { id } = req.params;
  const { ServiceName, Price, Unit, Description } = req.body;

  try {
    const pool = getPool();

    // Kiểm tra dịch vụ có tồn tại không
    const checkExists = await pool.request()
      .input('id', sql.Int, id)
      .query(`SELECT 1 FROM Service WHERE ServiceID = @id`);

    if (checkExists.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy dịch vụ" });
    }

    // Kiểm tra trùng tên (nếu đổi tên)
    if (ServiceName) {
      const checkName = await pool.request()
        .input('id', sql.Int, id)
        .input('ServiceName', sql.NVarChar, ServiceName)
        .query(`
          SELECT 1 FROM Service 
          WHERE ServiceName = @ServiceName AND ServiceID != @id
        `);

      if (checkName.recordset.length > 0) {
        return res.status(400).json({ message: "Tên dịch vụ đã tồn tại" });
      }
    }

    // Validate giá
    if (Price !== undefined && Price <= 0) {
      return res.status(400).json({ message: "Giá dịch vụ phải lớn hơn 0" });
    }

    // Cập nhật dịch vụ
    const result = await pool.request()
      .input('id', sql.Int, id)
      .input('ServiceName', sql.NVarChar, ServiceName)
      .input('Price', sql.Decimal(18, 2), Price)
      .input('Unit', sql.NVarChar, Unit)
      .input('Description', sql.NVarChar, Description)
      .query(`
        UPDATE Service
        SET 
          ServiceName = COALESCE(@ServiceName, ServiceName),
          Price = COALESCE(@Price, Price),
          Unit = COALESCE(@Unit, Unit),
          Description = COALESCE(@Description, Description)
        OUTPUT INSERTED.ServiceID, INSERTED.ServiceName, INSERTED.Price, 
               INSERTED.Unit, INSERTED.IsActive
        WHERE ServiceID = @id
      `);

    res.json({
      message: "Cập nhật dịch vụ thành công",
      data: result.recordset[0]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= XÓA DỊCH VỤ (UC016) =================
exports.delete = async (req, res) => {
  const { id } = req.params;
  const { force } = req.query; // ?force=true để xóa cứng

  try {
    const pool = getPool();

    // Kiểm tra dịch vụ có đang được sử dụng không
    const checkUsage = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT COUNT(*) AS UsageCount 
        FROM BookingService 
        WHERE ServiceID = @id
      `);

    const usageCount = checkUsage.recordset[0].UsageCount;

    // Nếu đã được sử dụng, chỉ cho phép soft delete (vô hiệu hóa)
    if (usageCount > 0 && force !== 'true') {
      return res.status(400).json({
        message: "Dịch vụ này đã được sử dụng trong các booking. Bạn có thể vô hiệu hóa dịch vụ thay vì xóa.",
        usageCount: usageCount,
        suggestion: "Sử dụng PATCH /api/services/:id/status để vô hiệu hóa hoặc thêm ?force=true để xóa cứng"
      });
    }

    // Xóa dịch vụ
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`DELETE FROM Service WHERE ServiceID = @id`);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Không tìm thấy dịch vụ" });
    }

    res.json({ 
      message: "Xóa dịch vụ thành công",
      deletedId: id
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= KÍCH HOẠT/VÔ HIỆU HÓA DỊCH VỤ =================
exports.toggleStatus = async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body; // Có thể truyền trực tiếp hoặc để tự động toggle

  try {
    const pool = getPool();

    // Lấy trạng thái hiện tại
    const current = await pool.request()
      .input('id', sql.Int, id)
      .query(`SELECT IsActive FROM Service WHERE ServiceID = @id`);

    if (current.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy dịch vụ" });
    }

    // Xác định trạng thái mới
    let newStatus;
    if (isActive !== undefined) {
      newStatus = isActive; // Dùng giá trị được truyền vào
    } else {
      newStatus = !current.recordset[0].IsActive; // Toggle
    }

    // Cập nhật trạng thái
    const result = await pool.request()
      .input('id', sql.Int, id)
      .input('IsActive', sql.Bit, newStatus)
      .query(`
        UPDATE Service
        SET IsActive = @IsActive
        OUTPUT INSERTED.ServiceID, INSERTED.ServiceName, INSERTED.IsActive
        WHERE ServiceID = @id
      `);

    res.json({
      message: `${newStatus ? 'Kích hoạt' : 'Vô hiệu hóa'} dịch vụ thành công`,
      data: result.recordset[0]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= THỐNG KÊ SỬ DỤNG DỊCH VỤ =================
exports.getUsageStats = async (req, res) => {
  const { id } = req.params;
  const { startDate, endDate } = req.query;

  try {
    const pool = getPool();
    const request = pool.request().input('id', sql.Int, id);

    let query = `
      SELECT 
        CAST(bs.UsageDate AS DATE) AS Date,
        COUNT(bs.BookingServiceID) AS UsageCount,
        SUM(bs.Quantity) AS TotalQuantity,
        SUM(bs.TotalPrice) AS Revenue
      FROM BookingService bs
      WHERE bs.ServiceID = @id
    `;

    if (startDate && endDate) {
      query += ` AND bs.UsageDate BETWEEN @startDate AND @endDate`;
      request.input('startDate', sql.Date, startDate);
      request.input('endDate', sql.Date, endDate);
    } else {
      query += ` AND bs.UsageDate >= DATEADD(MONTH, -3, GETDATE())`;
    }

    query += `
      GROUP BY CAST(bs.UsageDate AS DATE)
      ORDER BY Date DESC
    `;

    const result = await request.query(query);

    res.json({
      serviceId: id,
      period: {
        startDate: startDate || 'Last 3 months',
        endDate: endDate || 'Today'
      },
      statistics: result.recordset
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};