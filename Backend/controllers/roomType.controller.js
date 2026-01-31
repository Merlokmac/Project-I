const { getPool, sql } = require("../config/db");

// ================= LẤY DANH SÁCH LOẠI PHÒNG =================
exports.getAll = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request().query(`
      SELECT 
        rt.RoomTypeID,
        rt.TypeName,
        rt.BasePrice,
        rt.Capacity,
        rt.Description,
        rt.ImageURL,
        COUNT(r.RoomID) AS TotalRooms,
        SUM(CASE WHEN r.Status = 'Available' THEN 1 ELSE 0 END) AS AvailableRooms
      FROM RoomType rt
      LEFT JOIN Room r ON rt.RoomTypeID = r.RoomTypeID
      GROUP BY rt.RoomTypeID, rt.TypeName, rt.BasePrice, rt.Capacity, rt.Description, rt.ImageURL
      ORDER BY rt.TypeName
    `);

    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= LẤY CHI TIẾT LOẠI PHÒNG =================
exports.getById = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();
    
    // Lấy thông tin loại phòng
    const roomTypeResult = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          rt.RoomTypeID,
          rt.TypeName,
          rt.BasePrice,
          rt.Capacity,
          rt.Description,
          rt.ImageURL,
          COUNT(r.RoomID) AS TotalRooms,
          SUM(CASE WHEN r.Status = 'Available' THEN 1 ELSE 0 END) AS AvailableRooms,
          SUM(CASE WHEN r.Status = 'Occupied' THEN 1 ELSE 0 END) AS OccupiedRooms,
          SUM(CASE WHEN r.Status = 'Reserved' THEN 1 ELSE 0 END) AS ReservedRooms,
          SUM(CASE WHEN r.Status = 'Maintenance' THEN 1 ELSE 0 END) AS MaintenanceRooms,
          SUM(CASE WHEN r.Status = 'Cleaning' THEN 1 ELSE 0 END) AS CleaningRooms
        FROM RoomType rt
        LEFT JOIN Room r ON rt.RoomTypeID = r.RoomTypeID
        WHERE rt.RoomTypeID = @id
        GROUP BY rt.RoomTypeID, rt.TypeName, rt.BasePrice, rt.Capacity, rt.Description, rt.ImageURL
      `);

    if (roomTypeResult.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy loại phòng" });
    }

    // Lấy danh sách phòng thuộc loại phòng này
    const roomsResult = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          RoomID,
          RoomNumber,
          FloorNumber,
          Status,
          Description,
          LastUpdated
        FROM Room
        WHERE RoomTypeID = @id
        ORDER BY RoomNumber
      `);

    const roomType = roomTypeResult.recordset[0];
    roomType.Rooms = roomsResult.recordset;

    res.json(roomType);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= THÊM LOẠI PHÒNG MỚI =================
exports.create = async (req, res) => {
  const { TypeName, BasePrice, Capacity, Description, ImageURL } = req.body;

  if (!TypeName || !BasePrice || !Capacity) {
    return res.status(400).json({ message: "Thiếu thông tin bắt buộc (TypeName, BasePrice, Capacity)" });
  }

  if (BasePrice <= 0) {
    return res.status(400).json({ message: "Giá phòng phải lớn hơn 0" });
  }

  if (Capacity <= 0) {
    return res.status(400).json({ message: "Sức chứa phải lớn hơn 0" });
  }

  try {
    const pool = getPool();

    // Kiểm tra trùng tên loại phòng
    const checkName = await pool.request()
      .input('TypeName', sql.NVarChar, TypeName)
      .query(`SELECT 1 FROM RoomType WHERE TypeName = @TypeName`);

    if (checkName.recordset.length > 0) {
      return res.status(400).json({ message: "Tên loại phòng đã tồn tại" });
    }

    // Tạo loại phòng mới
    const result = await pool.request()
      .input('TypeName', sql.NVarChar, TypeName)
      .input('BasePrice', sql.Decimal(18, 2), BasePrice)
      .input('Capacity', sql.Int, Capacity)
      .input('Description', sql.NVarChar, Description || null)
      .input('ImageURL', sql.NVarChar, ImageURL || null)
      .query(`
        INSERT INTO RoomType (TypeName, BasePrice, Capacity, Description, ImageURL)
        OUTPUT INSERTED.RoomTypeID, INSERTED.TypeName, INSERTED.BasePrice, INSERTED.Capacity
        VALUES (@TypeName, @BasePrice, @Capacity, @Description, @ImageURL)
      `);

    res.status(201).json({ 
      message: "Tạo loại phòng thành công",
      data: result.recordset[0]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= CẬP NHẬT LOẠI PHÒNG =================
exports.update = async (req, res) => {
  const { id } = req.params;
  const { TypeName, BasePrice, Capacity, Description, ImageURL } = req.body;

  try {
    const pool = getPool();

    // Kiểm tra loại phòng có tồn tại không
    const checkExists = await pool.request()
      .input('id', sql.Int, id)
      .query(`SELECT 1 FROM RoomType WHERE RoomTypeID = @id`);

    if (checkExists.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy loại phòng" });
    }

    // Kiểm tra trùng tên (nếu đổi tên)
    if (TypeName) {
      const checkName = await pool.request()
        .input('id', sql.Int, id)
        .input('TypeName', sql.NVarChar, TypeName)
        .query(`SELECT 1 FROM RoomType WHERE TypeName = @TypeName AND RoomTypeID != @id`);

      if (checkName.recordset.length > 0) {
        return res.status(400).json({ message: "Tên loại phòng đã tồn tại" });
      }
    }

    // Validate giá và sức chứa
    if (BasePrice !== undefined && BasePrice <= 0) {
      return res.status(400).json({ message: "Giá phòng phải lớn hơn 0" });
    }

    if (Capacity !== undefined && Capacity <= 0) {
      return res.status(400).json({ message: "Sức chứa phải lớn hơn 0" });
    }

    // Cập nhật loại phòng
    const result = await pool.request()
      .input('id', sql.Int, id)
      .input('TypeName', sql.NVarChar, TypeName)
      .input('BasePrice', sql.Decimal(18, 2), BasePrice)
      .input('Capacity', sql.Int, Capacity)
      .input('Description', sql.NVarChar, Description)
      .input('ImageURL', sql.NVarChar, ImageURL)
      .query(`
        UPDATE RoomType
        SET 
          TypeName = COALESCE(@TypeName, TypeName),
          BasePrice = COALESCE(@BasePrice, BasePrice),
          Capacity = COALESCE(@Capacity, Capacity),
          Description = COALESCE(@Description, Description),
          ImageURL = COALESCE(@ImageURL, ImageURL)
        OUTPUT INSERTED.RoomTypeID, INSERTED.TypeName, INSERTED.BasePrice, INSERTED.Capacity
        WHERE RoomTypeID = @id
      `);

    res.json({ 
      message: "Cập nhật loại phòng thành công",
      data: result.recordset[0]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= XÓA LOẠI PHÒNG =================
exports.delete = async (req, res) => {
  const { id } = req.params;

  try {
    const pool = getPool();

    // Kiểm tra có phòng nào đang sử dụng loại phòng này không
    const checkRooms = await pool.request()
      .input('id', sql.Int, id)
      .query(`SELECT COUNT(*) AS RoomCount FROM Room WHERE RoomTypeID = @id`);

    if (checkRooms.recordset[0].RoomCount > 0) {
      return res.status(400).json({ 
        message: "Không thể xóa loại phòng này vì đang có phòng sử dụng",
        roomCount: checkRooms.recordset[0].RoomCount
      });
    }

    // Xóa loại phòng
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`DELETE FROM RoomType WHERE RoomTypeID = @id`);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Không tìm thấy loại phòng" });
    }

    res.json({ message: "Xóa loại phòng thành công" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
