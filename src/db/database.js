import * as SQLite from 'expo-sqlite';
import logger from '../utils/logger';

export const db = SQLite.openDatabaseSync('cars.db');

export const initDB = () => {
  try {
    // Main cars table
    db.execSync(`
      CREATE TABLE IF NOT EXISTS cars (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plate_number TEXT,
        model_name TEXT,
        year INTEGER,
        ownership TEXT,
        loan TEXT,
        purchase_price INTEGER,
        sold_price INTEGER,
        image_uri TEXT,
        status TEXT DEFAULT 'IN',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        sold_at DATETIME
      );
    `);

    // Custom fields data table
    db.execSync(`
      CREATE TABLE IF NOT EXISTS car_custom_fields (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        car_id INTEGER NOT NULL,
        field_id TEXT NOT NULL,
        field_value TEXT,
        FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE
      );
    `);

    // Add index for faster filtering
    db.execSync(`
      CREATE INDEX IF NOT EXISTS idx_status ON cars(status);
    `);

    // Add index for custom fields lookup
    db.execSync(`
      CREATE INDEX IF NOT EXISTS idx_car_custom_fields ON car_custom_fields(car_id);
    `);

    // Add sold_at column if it doesn't exist (for existing databases)
    try {
      db.execSync(`ALTER TABLE cars ADD COLUMN sold_at DATETIME;`);
    } catch (error) {
      // Column already exists, ignore
    }

    logger.log('Database initialized successfully');
  } catch (error) {
    logger.error('Database initialization error:', error);
  }
};

// Helper function to save custom field values
export const saveCustomFieldValue = (carId, fieldId, value) => {
  try {
    // Check if already exists
    const existing = db.getFirstSync(
      `SELECT id FROM car_custom_fields WHERE car_id = ? AND field_id = ?`,
      [carId, fieldId]
    );

    if (existing) {
      // Update existing
      db.runSync(
        `UPDATE car_custom_fields SET field_value = ? WHERE car_id = ? AND field_id = ?`,
        [value, carId, fieldId]
      );
    } else {
      // Insert new
      db.runSync(
        `INSERT INTO car_custom_fields (car_id, field_id, field_value) VALUES (?, ?, ?)`,
        [carId, fieldId, value]
      );
    }
  } catch (error) {
    logger.error('Error saving custom field:', error);
  }
};

// Helper function to get custom field values for a car
export const getCustomFieldValues = (carId) => {
  try {
    const values = db.getAllSync(
      `SELECT field_id, field_value FROM car_custom_fields WHERE car_id = ?`,
      [carId]
    );

    // Convert to object { field_id: value }
    const result = {};
    values.forEach(row => {
      result[row.field_id] = row.field_value;
    });

    return result;
  } catch (error) {
    logger.error('Error getting custom fields:', error);
    return {};
  }
};

// Helper function to delete custom fields for a car
export const deleteCustomFields = (carId) => {
  try {
    db.runSync(`DELETE FROM car_custom_fields WHERE car_id = ?`, [carId]);
  } catch (error) {
    logger.error('Error deleting custom fields:', error);
  }
};

// Helper function to format date for display
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';

  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // If today
  if (diffDays === 0) {
    return 'Today';
  }

  // If yesterday
  if (diffDays === 1) {
    return 'Yesterday';
  }

  // If within a week
  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }

  // Otherwise show formatted date
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

// Helper function to get days in stock
export const getDaysInStock = (createdAt, soldAt) => {
  if (!createdAt) return 0;

  const startDate = new Date(createdAt);
  const endDate = soldAt ? new Date(soldAt) : new Date();

  const diffTime = Math.abs(endDate - startDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
};