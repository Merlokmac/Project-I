const { getPool, sql } = require("../config/db");

// GET /api/rooms - Lấy danh sách phòng
exports.getAll = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request().query(`
      SELECT 
        r.RoomID, r.RoomNumber, r.FloorNumber, r.Status, 
        r.Description, r.LastUpdated,
        rt.RoomTypeID, rt.TypeName, rt.BasePrice, rt.Capacity
      FROM Room r
      INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
      ORDER BY r.FloorNumber, r.RoomNumber
    `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/rooms/{id} - Lấy chi tiết phòng
exports.getById = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          r.RoomID, r.RoomNumber, r.FloorNumber, r.Status, 
          r.Description, r.LastUpdated,
          rt.RoomTypeID, rt.TypeName, rt.BasePrice, rt.Capacity, 
          rt.Description as TypeDescription, rt.ImageURL
        FROM Room r
        INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
        WHERE r.RoomID = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy phòng" });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/rooms - Thêm phòng mới (UC010)
exports.create = async (req, res) => {
  const { RoomNumber, RoomTypeID, FloorNumber, Description } = req.body;

  if (!RoomNumber || !RoomTypeID) {
    return res.status(400).json({ 
      message: "Thiếu số phòng hoặc loại phòng" 
    });
  }

  try {
    const pool = getPool();

    // Kiểm tra số phòng trùng
    const checkRoom = await pool.request()
      .input('RoomNumber', sql.NVarChar, RoomNumber)
      .query(`SELECT 1 FROM Room WHERE RoomNumber = @RoomNumber`);

    if (checkRoom.recordset.length > 0) {
      return res.status(400).json({ message: "Số phòng đã tồn tại" });
    }

    const result = await pool.request()
      .input('RoomNumber', sql.NVarChar, RoomNumber)
      .input('RoomTypeID', sql.Int, RoomTypeID)
      .input('FloorNumber', sql.Int, FloorNumber || null)
      .input('Description', sql.NVarChar, Description || null)
      .query(`
        INSERT INTO Room (RoomNumber, RoomTypeID, FloorNumber, Status, Description)
        OUTPUT INSERTED.RoomID
        VALUES (@RoomNumber, @RoomTypeID, @FloorNumber, 'Available', @Description)
      `);

    const RoomID = result.recordset[0].RoomID;

    res.json({ 
      message: "Thêm phòng thành công", 
      RoomID 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/rooms/{id} - Cập nhật thông tin phòng (UC011)
exports.update = async (req, res) => {
  const { id } = req.params;
  const { RoomNumber, RoomTypeID, FloorNumber, Description } = req.body;

  if (!RoomNumber || !RoomTypeID) {
    return res.status(400).json({ 
      message: "Thiếu số phòng hoặc loại phòng" 
    });
  }

  try {
    const pool = getPool();

    // Kiểm tra số phòng trùng (ngoại trừ chính nó)
    const checkRoom = await pool.request()
      .input('RoomNumber', sql.NVarChar, RoomNumber)
      .input('id', sql.Int, id)
      .query(`
        SELECT 1 FROM Room 
        WHERE RoomNumber = @RoomNumber AND RoomID != @id
      `);

    if (checkRoom.recordset.length > 0) {
      return res.status(400).json({ message: "Số phòng đã tồn tại" });
    }

    await pool.request()
      .input('id', sql.Int, id)
      .input('RoomNumber', sql.NVarChar, RoomNumber)
      .input('RoomTypeID', sql.Int, RoomTypeID)
      .input('FloorNumber', sql.Int, FloorNumber || null)
      .input('Description', sql.NVarChar, Description || null)
      .query(`
        UPDATE Room
        SET RoomNumber = @RoomNumber,
            RoomTypeID = @RoomTypeID,
            FloorNumber = @FloorNumber,
            Description = @Description,
            LastUpdated = GETDATE()
        WHERE RoomID = @id
      `);

    res.json({ message: "Cập nhật phòng thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /api/rooms/{id}/status - Cập nhật trạng thái phòng
exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const { Status } = req.body;

  const validStatuses = ['Available', 'Occupied', 'Reserved', 'Maintenance', 'Cleaning'];
  
  if (!Status || !validStatuses.includes(Status)) {
    return res.status(400).json({ 
      message: `Trạng thái không hợp lệ. Chọn: ${validStatuses.join(', ')}` 
    });
  }

  try {
    const pool = getPool();

    await pool.request()
      .input('id', sql.Int, id)
      .input('Status', sql.NVarChar, Status)
      .query(`
        UPDATE Room
        SET Status = @Status,
            LastUpdated = GETDATE()
        WHERE RoomID = @id
      `);

    res.json({ message: "Cập nhật trạng thái phòng thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/rooms/{id} - Xóa phòng (UC012)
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
        WHERE RoomID = @id
      `);

    if (checkBooking.recordset[0].Total > 0) {
      return res.status(400).json({
        message: "Không thể xóa phòng đã có booking"
      });
    }

    await pool.request()
      .input('id', sql.Int, id)
      .query(`DELETE FROM Room WHERE RoomID = @id`);

    res.json({ message: "Xóa phòng thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/rooms/search - Tìm kiếm phòng (UC013)
exports.search = async (req, res) => {
  const { keyword, roomTypeId, status, floorNumber } = req.query;

  try {
    const pool = getPool();
    let query = `
      SELECT 
        r.RoomID, r.RoomNumber, r.FloorNumber, r.Status, 
        r.Description, r.LastUpdated,
        rt.RoomTypeID, rt.TypeName, rt.BasePrice, rt.Capacity
      FROM Room r
      INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
      WHERE 1=1
    `;

    const request = pool.request();

    if (keyword) {
      query += ` AND r.RoomNumber LIKE @keyword`;
      request.input('keyword', sql.NVarChar, `%${keyword}%`);
    }

    if (roomTypeId) {
      query += ` AND r.RoomTypeID = @roomTypeId`;
      request.input('roomTypeId', sql.Int, parseInt(roomTypeId));
    }

    if (status) {
      query += ` AND r.Status = @status`;
      request.input('status', sql.NVarChar, status);
    }

    if (floorNumber) {
      query += ` AND r.FloorNumber = @floorNumber`;
      request.input('floorNumber', sql.Int, parseInt(floorNumber));
    }

    query += ` ORDER BY r.FloorNumber, r.RoomNumber`;

    const result = await request.query(query);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/rooms/available - Tìm phòng trống theo ngày
exports.getAvailable = async (req, res) => {
  const { checkInDate, checkOutDate, roomTypeId } = req.query;

  if (!checkInDate || !checkOutDate) {
    return res.status(400).json({ 
      message: "Thiếu ngày check-in hoặc check-out" 
    });
  }

  try {
    const pool = getPool();
    let query = `
      SELECT 
        r.RoomID, r.RoomNumber, r.FloorNumber, r.Status,
        rt.TypeName, rt.BasePrice, rt.Capacity
      FROM Room r
      INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
      WHERE r.Status = 'Available'
      AND r.RoomID NOT IN (
        SELECT RoomID 
        FROM Booking 
        WHERE Status NOT IN ('Cancelled', 'Completed')
        AND (
          (@checkInDate BETWEEN CheckInDate AND CheckOutDate)
          OR (@checkOutDate BETWEEN CheckInDate AND CheckOutDate)
          OR (CheckInDate BETWEEN @checkInDate AND @checkOutDate)
        )
      )
    `;

    const request = pool.request()
      .input('checkInDate', sql.Date, checkInDate)
      .input('checkOutDate', sql.Date, checkOutDate);

    if (roomTypeId) {
      query += ` AND r.RoomTypeID = @roomTypeId`;
      request.input('roomTypeId', sql.Int, parseInt(roomTypeId));
    }

    query += ` ORDER BY rt.BasePrice, r.RoomNumber`;

    const result = await request.query(query);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/rooms/by-type/{typeId} - Lấy phòng theo loại
exports.getByType = async (req, res) => {
  const { typeId } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('typeId', sql.Int, typeId)
      .query(`
        SELECT 
          r.RoomID, r.RoomNumber, r.FloorNumber, r.Status, 
          r.Description, r.LastUpdated,
          rt.TypeName, rt.BasePrice, rt.Capacity
        FROM Room r
        INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
        WHERE r.RoomTypeID = @typeId
        ORDER BY r.FloorNumber, r.RoomNumber
      `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/rooms/by-floor/{floor} - Lấy phòng theo tầng
exports.getByFloor = async (req, res) => {
  const { floor } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('floor', sql.Int, floor)
      .query(`
        SELECT 
          r.RoomID, r.RoomNumber, r.FloorNumber, r.Status, 
          r.Description, r.LastUpdated,
          rt.TypeName, rt.BasePrice, rt.Capacity
        FROM Room r
        INNER JOIN RoomType rt ON r.RoomTypeID = rt.RoomTypeID
        WHERE r.FloorNumber = @floor
        ORDER BY r.RoomNumber
      `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/rooms/statistics - Thống kê tình trạng phòng
exports.getStatistics = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request().query(`
      SELECT 
        Status,
        COUNT(*) as Count
      FROM Room
      GROUP BY Status
      ORDER BY Status
    `);

    const total = await pool.request().query(`
      SELECT COUNT(*) as Total FROM Room
    `);

    res.json({
      total: total.recordset[0].Total,
      byStatus: result.recordset
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};