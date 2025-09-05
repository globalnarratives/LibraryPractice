const express = require('express');
const router = express.Router();
const db = require('../database');

// GET /api/books - Get all books (sorted by LCC number)
router.get('/', async (req, res) => {
  try {
    const books = await db.getAllBooks();
    res.json(books);
  } catch (error) {
    console.error('Error fetching books:', error);
    res.status(500).json({ error: 'Failed to fetch books' });
  }
});

// GET /api/books/search?q=searchTerm - Search books
router.get('/search', async (req, res) => {
  try {
    const searchTerm = req.query.q;
    
    if (!searchTerm) {
      return res.status(400).json({ error: 'Search term is required' });
    }
    
    const books = await db.searchBooks(searchTerm);
    res.json(books);
  } catch (error) {
    console.error('Error searching books:', error);
    res.status(500).json({ error: 'Failed to search books' });
  }
});

// GET /api/books/:lcc - Get a specific book by LCC number
router.get('/:lcc', async (req, res) => {
  try {
    const lccNumber = decodeURIComponent(req.params.lcc);
    
    if (!lccNumber) {
      return res.status(400).json({ error: 'Valid LCC number is required' });
    }
    
    const book = await db.getBookByLCC(lccNumber);
    
    if (book) {
      res.json(book);
    } else {
      res.status(404).json({ error: 'Book not found' });
    }
  } catch (error) {
    console.error('Error fetching book:', error);
    res.status(500).json({ error: 'Failed to fetch book' });
  }
});

// POST /api/books - Add a new book
router.post('/', async (req, res) => {
  try {
    const { title, lcc_number, publisher_id, publication_year, reading_status, authors } = req.body;
    
    // Validate required fields
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    
    if (!lcc_number) {
      return res.status(400).json({ error: 'LCC Number is required' });
    }
    
    // Validate publication year if provided
    if (publication_year && (publication_year < 0 || publication_year > new Date().getFullYear() + 1)) {
      return res.status(400).json({
        error: 'Invalid publication year',
        message: 'Publication year must be between 0 and current year + 1'
      });
    }
    
    // Create book data object
    const bookData = {
      title: title.trim(),
      lcc_number: lcc_number.trim(),
      publisher_id: publisher_id || null,
      publication_year: publication_year ? parseInt(publication_year) : null,
      reading_status: reading_status || 'unread'
    };
    
    // Add the book first
    const newBook = await db.addBook(bookData);
    
    // Add authors if provided
    if (authors && Array.isArray(authors) && authors.length > 0) {
      for (let i = 0; i < authors.length; i++) {
        const author = authors[i];
        await db.addBookAuthor(
          lcc_number.trim(),
          author.author_id,
          author.role || 'author',
          i === 0 // First author is primary
        );
      }
    }
    
    res.status(201).json({
      message: 'Book added successfully',
      book: newBook
    });
    
  } catch (error) {
    console.error('Error adding book:', error);
    
    // Handle duplicate LCC number error
    if (error.message && error.message.includes('UNIQUE constraint failed')) {
      res.status(409).json({
        error: 'Duplicate book found',
        message: 'A book with this LCC number already exists'
      });
    } else {
      res.status(500).json({ error: 'Failed to add book' });
    }
  }
});

// PUT /api/books/:lcc - Update a book
router.put('/:lcc', async (req, res) => {
  try {
    const lccNumber = decodeURIComponent(req.params.lcc);
    const { title, publisher_id, publication_year, reading_status } = req.body;
    
    if (!lccNumber) {
      return res.status(400).json({ error: 'Valid LCC number is required' });
    }
    
    // Validate required fields
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    
    // Validate publication year if provided
    if (publication_year && (publication_year < 0 || publication_year > new Date().getFullYear() + 1)) {
      return res.status(400).json({
        error: 'Invalid publication year',
        message: 'Publication year must be between 0 and current year + 1'
      });
    }
    
    // Create book data object
    const bookData = {
      title: title.trim(),
      publisher_id: publisher_id || null,
      publication_year: publication_year ? parseInt(publication_year) : null,
      reading_status: reading_status || 'unread'
    };
    
    // Update book in database
    const result = await db.updateBook(lccNumber, bookData);
    
    if (result.updated) {
      res.json({
        message: 'Book updated successfully',
        book: result.book
      });
    } else {
      res.status(404).json({ error: 'Book not found' });
    }
    
  } catch (error) {
    console.error('Error updating book:', error);
    res.status(500).json({ error: 'Failed to update book' });
  }
});

// DELETE /api/books/:lcc - Delete a book
router.delete('/:lcc', async (req, res) => {
  try {
    const lccNumber = decodeURIComponent(req.params.lcc);
    
    if (!lccNumber) {
      return res.status(400).json({ error: 'Valid LCC number is required' });
    }
    
    const result = await db.deleteBook(lccNumber);
    
    if (result.deleted) {
      res.json({
        message: 'Book deleted successfully',
        lcc_number: lccNumber
      });
    } else {
      res.status(404).json({ error: 'Book not found' });
    }
    
  } catch (error) {
    console.error('Error deleting book:', error);
    res.status(500).json({ error: 'Failed to delete book' });
  }
});

// === AUTHOR ROUTES ===

// GET /api/authors - Get all authors
router.get('/authors/all', async (req, res) => {
  try {
    const authors = await db.getAllAuthors();
    res.json(authors);
  } catch (error) {
    console.error('Error fetching authors:', error);
    res.status(500).json({ error: 'Failed to fetch authors' });
  }
});

// POST /api/authors - Add a new author
router.post('/authors', async (req, res) => {
  try {
    const { first_name, last_name, bio, birth_year } = req.body;
    
    // Validate required fields
    if (!first_name || !last_name) {
      return res.status(400).json({ error: 'First name and last name are required' });
    }
    
    const authorData = {
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      bio: bio ? bio.trim() : null,
      birth_year: birth_year ? parseInt(birth_year) : null
    };
    
    const newAuthor = await db.addAuthor(authorData);
    
    res.status(201).json({
      message: 'Author added successfully',
      author: newAuthor
    });
    
  } catch (error) {
    console.error('Error adding author:', error);
    res.status(500).json({ error: 'Failed to add author' });
  }
});

// === PUBLISHER ROUTES ===

// GET /api/publishers - Get all publishers
router.get('/publishers/all', async (req, res) => {
  try {
    const publishers = await db.getAllPublishers();
    res.json(publishers);
  } catch (error) {
    console.error('Error fetching publishers:', error);
    res.status(500).json({ error: 'Failed to fetch publishers' });
  }
});

// GET /api/publishers/:id - Get publisher details with their books
router.get('/publishers/:id', async (req, res) => {
  try {
    const publisherId = parseInt(req.params.id);
    
    if (!publisherId || publisherId < 1) {
      return res.status(400).json({ error: 'Valid publisher ID is required' });
    }
    
    const publisher = await db.getPublisherById(publisherId);
    
    if (!publisher) {
      return res.status(404).json({ error: 'Publisher not found' });
    }
    
    const books = await db.getBooksByPublisher(publisherId);
    
    res.json({
      publisher,
      books
    });
    
  } catch (error) {
    console.error('Error fetching publisher details:', error);
    res.status(500).json({ error: 'Failed to fetch publisher details' });
  }
});

// GET /api/authors/:id - Get author details with their books
router.get('/authors/:id', async (req, res) => {
  try {
    const authorId = parseInt(req.params.id);
    
    if (!authorId || authorId < 1) {
      return res.status(400).json({ error: 'Valid author ID is required' });
    }
    
    const author = await db.getAuthorById(authorId);
    
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }
    
    const books = await db.getBooksByAuthor(authorId);
    
    res.json({
      author,
      books
    });
    
  } catch (error) {
    console.error('Error fetching author details:', error);
    res.status(500).json({ error: 'Failed to fetch author details' });
  }
});

// POST /api/publishers - Add a new publisher
router.post('/publishers', async (req, res) => {
  try {
    const { name, location, founded_year } = req.body;
    
    // Validate required fields
    if (!name) {
      return res.status(400).json({ error: 'Publisher name is required' });
    }
    
    const publisherData = {
      name: name.trim(),
      location: location ? location.trim() : null,
      founded_year: founded_year ? parseInt(founded_year) : null
    };
    
    const newPublisher = await db.addPublisher(publisherData);
    
    res.status(201).json({
      message: 'Publisher added successfully',
      publisher: newPublisher
    });
    
  } catch (error) {
    console.error('Error adding publisher:', error);
    
    // Handle duplicate publisher name error
    if (error.message && error.message.includes('UNIQUE constraint failed')) {
      res.status(409).json({
        error: 'Duplicate publisher',
        message: 'A publisher with this name already exists'
      });
    } else {
      res.status(500).json({ error: 'Failed to add publisher' });
    }
  }
});

module.exports = router;