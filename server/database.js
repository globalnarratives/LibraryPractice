// Updated database.js with LCC-centric design for academic library

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database connection
const dbPath = path.join(__dirname, '..', 'library.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Create books table with LCC as primary organizing principle
const createBooksTable = () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS books (
      lcc_number TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      publisher_id INTEGER,
      publication_year INTEGER,
      reading_status TEXT DEFAULT 'unread',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (publisher_id) REFERENCES publishers (id)
    )
  `;
  
  db.run(sql, (err) => {
    if (err) {
      console.error('Error creating books table:', err.message);
    } else {
      console.log('Books table ready');
    }
  });
};

// Create authors table
const createAuthorsTable = () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS authors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      bio TEXT,
      birth_year INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  db.run(sql, (err) => {
    if (err) {
      console.error('Error creating authors table:', err.message);
    } else {
      console.log('Authors table ready');
    }
  });
};

// Create book_authors junction table for many-to-many relationship
const createBookAuthorsTable = () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS book_authors (
      lcc_number TEXT,
      author_id INTEGER,
      role TEXT DEFAULT 'author',
      is_primary BOOLEAN DEFAULT FALSE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (lcc_number, author_id),
      FOREIGN KEY (lcc_number) REFERENCES books (lcc_number) ON DELETE CASCADE,
      FOREIGN KEY (author_id) REFERENCES authors (id) ON DELETE CASCADE
    )
  `;
  
  db.run(sql, (err) => {
    if (err) {
      console.error('Error creating book_authors table:', err.message);
    } else {
      console.log('Book_authors table ready');
    }
  });
};

// Create publishers table
const createPublishersTable = () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS publishers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      location TEXT,
      founded_year INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  db.run(sql, (err) => {
    if (err) {
      console.error('Error creating publishers table:', err.message);
    } else {
      console.log('Publishers table ready');
    }
  });
};

// Database operations
const dbOperations = {
  // === AUTHOR OPERATIONS ===
  
  // Get all authors
  getAllAuthors: () => {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM authors ORDER BY last_name ASC, first_name ASC';
      db.all(sql, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // Add a new author
  addAuthor: (author) => {
    return new Promise((resolve, reject) => {
      const { first_name, last_name, bio, birth_year } = author;
      
      const sql = `
        INSERT INTO authors (first_name, last_name, bio, birth_year)
        VALUES (?, ?, ?, ?)
      `;
      
      const params = [first_name, last_name, bio || null, birth_year || null];
      
      db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, ...author });
        }
      });
    });
  },

  // === PUBLISHER OPERATIONS ===
  
  // Get all publishers
  getAllPublishers: () => {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM publishers ORDER BY name ASC';
      db.all(sql, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // Add a new publisher
  addPublisher: (publisher) => {
    return new Promise((resolve, reject) => {
      const { name, location, founded_year } = publisher;
      
      const sql = `
        INSERT INTO publishers (name, location, founded_year)
        VALUES (?, ?, ?)
      `;
      
      const params = [name, location || null, founded_year || null];
      
      db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, ...publisher });
        }
      });
    });
  },

  // === BOOK OPERATIONS ===
  
  // Get all books with authors and publisher info, sorted by LCC number
  getAllBooks: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          b.lcc_number,
          b.title,
          b.publication_year,
          b.reading_status,
          b.created_at,
          p.name as publisher_name,
          p.id as publisher_id,
          GROUP_CONCAT(
            CASE 
              WHEN ba.is_primary = 1 THEN a.last_name || ', ' || a.first_name
              ELSE NULL 
            END
          ) as primary_author,
          GROUP_CONCAT(
            CASE 
              WHEN ba.is_primary = 1 THEN a.id
              ELSE NULL 
            END
          ) as primary_author_id,
          GROUP_CONCAT(
            CASE 
              WHEN ba.is_primary = 0 THEN a.last_name || ', ' || a.first_name || ' (' || ba.role || ')'
              ELSE NULL 
            END
          ) as other_authors
        FROM books b
        LEFT JOIN publishers p ON b.publisher_id = p.id
        LEFT JOIN book_authors ba ON b.lcc_number = ba.lcc_number
        LEFT JOIN authors a ON ba.author_id = a.id
        GROUP BY b.lcc_number, b.title, b.publication_year, b.reading_status, b.created_at, p.name, p.id
        ORDER BY b.lcc_number ASC
      `;
      
      db.all(sql, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // Add a new book
  addBook: (book) => {
    return new Promise((resolve, reject) => {
      const { lcc_number, title, publisher_id, publication_year, reading_status } = book;
      
      const sql = `
        INSERT INTO books (lcc_number, title, publisher_id, publication_year, reading_status)
        VALUES (?, ?, ?, ?, ?)
      `;
      
      const params = [lcc_number, title, publisher_id || null, publication_year, reading_status || 'unread'];
      
      db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ lcc_number, ...book });
        }
      });
    });
  },

  // Add author to book
  addBookAuthor: (lcc_number, author_id, role = 'author', is_primary = false) => {
    return new Promise((resolve, reject) => {
      const sql = `
        INSERT INTO book_authors (lcc_number, author_id, role, is_primary)
        VALUES (?, ?, ?, ?)
      `;
      
      db.run(sql, [lcc_number, author_id, role, is_primary], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ lcc_number, author_id, role, is_primary });
        }
      });
    });
  },

  // Update a book
  updateBook: (lcc_number, book) => {
    return new Promise((resolve, reject) => {
      const { title, publisher_id, publication_year, reading_status } = book;
      
      const sql = `
        UPDATE books 
        SET title = ?, publisher_id = ?, publication_year = ?, reading_status = ?
        WHERE lcc_number = ?
      `;
      
      const params = [title, publisher_id, publication_year, reading_status, lcc_number];
      
      db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          if (this.changes > 0) {
            resolve({ updated: true, book: { lcc_number, ...book } });
          } else {
            resolve({ updated: false });
          }
        }
      });
    });
  },

  // Delete a book
  deleteBook: (lcc_number) => {
    return new Promise((resolve, reject) => {
      const sql = "DELETE FROM books WHERE lcc_number = ?";
      db.run(sql, [lcc_number], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ deleted: this.changes > 0, lcc_number: lcc_number });
        }
      });
    });
  },

  // Search books across all fields, maintaining LCC sort order
  searchBooks: (searchTerm) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT DISTINCT
          b.lcc_number,
          b.title,
          b.publication_year,
          b.reading_status,
          p.name as publisher_name,
          GROUP_CONCAT(
            CASE 
              WHEN ba.is_primary = 1 THEN a.last_name || ', ' || a.first_name
              ELSE NULL 
            END
          ) as primary_author
        FROM books b
        LEFT JOIN publishers p ON b.publisher_id = p.id
        LEFT JOIN book_authors ba ON b.lcc_number = ba.lcc_number
        LEFT JOIN authors a ON ba.author_id = a.id
        WHERE b.title LIKE ?
           OR b.lcc_number LIKE ?
           OR a.first_name LIKE ?
           OR a.last_name LIKE ?
           OR p.name LIKE ?
           OR b.reading_status LIKE ?
        GROUP BY b.lcc_number, b.title, b.publication_year, b.reading_status, p.name
        ORDER BY b.lcc_number ASC
      `;
      
      const searchPattern = `%${searchTerm}%`;
      const params = Array(6).fill(searchPattern);
      
      db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // Get book by LCC number with all author details
  getBookByLCC: (lcc_number) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          b.*,
          p.name as publisher_name,
          json_group_array(
            json_object(
              'author_id', a.id,
              'first_name', a.first_name,
              'last_name', a.last_name,
              'role', ba.role,
              'is_primary', ba.is_primary
            )
          ) as authors
        FROM books b
        LEFT JOIN publishers p ON b.publisher_id = p.id
        LEFT JOIN book_authors ba ON b.lcc_number = ba.lcc_number
        LEFT JOIN authors a ON ba.author_id = a.id
        WHERE b.lcc_number = ?
        GROUP BY b.lcc_number
      `;
      
      db.get(sql, [lcc_number], (err, row) => {
        if (err) {
          reject(err);
        } else {
          if (row && row.authors) {
            try {
              row.authors = JSON.parse(row.authors).filter(author => author.author_id !== null);
            } catch (e) {
              row.authors = [];
            }
          }
          resolve(row);
        }
      });
    });
  },

  // === PROFILE OPERATIONS ===
  
  // Get author by ID
  getAuthorById: (author_id) => {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM authors WHERE id = ?';
      db.get(sql, [author_id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  // Get all books by a specific author
  getBooksByAuthor: (author_id) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          b.lcc_number,
          b.title,
          b.publication_year,
          b.reading_status,
          ba.role,
          ba.is_primary,
          p.name as publisher_name
        FROM books b
        INNER JOIN book_authors ba ON b.lcc_number = ba.lcc_number
        LEFT JOIN publishers p ON b.publisher_id = p.id
        WHERE ba.author_id = ?
        ORDER BY b.lcc_number ASC
      `;
      
      db.all(sql, [author_id], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // Get publisher by ID
  getPublisherById: (publisher_id) => {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM publishers WHERE id = ?';
      db.get(sql, [publisher_id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  // Get all books by a specific publisher
  getBooksByPublisher: (publisher_id) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          b.lcc_number,
          b.title,
          b.publication_year,
          b.reading_status,
          GROUP_CONCAT(
            CASE 
              WHEN ba.is_primary = 1 THEN a.last_name || ', ' || a.first_name
              ELSE NULL 
            END
          ) as primary_author
        FROM books b
        LEFT JOIN book_authors ba ON b.lcc_number = ba.lcc_number
        LEFT JOIN authors a ON ba.author_id = a.id
        WHERE b.publisher_id = ?
        GROUP BY b.lcc_number, b.title, b.publication_year, b.reading_status
        ORDER BY b.lcc_number ASC
      `;
      
      db.all(sql, [publisher_id], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }
};

// Initialize all tables
const initializeTables = () => {
  createBooksTable();
  createAuthorsTable();
  createBookAuthorsTable();
  createPublishersTable();
};

// Close database connection gracefully
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
});

// Initialize database when this module is loaded
initializeTables();

module.exports = dbOperations;