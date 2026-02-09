
import * as SQLite from 'expo-sqlite';
export const db = SQLite.openDatabase('cars.db');

export const initDB = () => {
  db.transaction(tx => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS cars (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plate_number TEXT,
        model_name TEXT,
        year INTEGER,
        ownership TEXT,
        loan TEXT,
        purchase_price INTEGER,
        sold_price INTEGER,
        image_uri TEXT,
        status TEXT,
        created_at TEXT
      );`
    );
  });
};
