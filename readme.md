# Personal Library Tracker

A web-based application for managing an academic library collection using Library of Congress Classification (LCC) numbers as the primary organizational system.

## Overview

This application was built to catalog and organize a personal academic library, with books sorted and displayed by LCC number to mirror physical shelf arrangement. It implements a relational database structure to properly handle relationships between books, authors, and publishers.

## Features

- **LCC-Centric Organization**: Books are sorted by Library of Congress Classification numbers
- **Relational Data Structure**: Separate entities for books, authors, and publishers with proper relationships
- **Author/Publisher Profiles**: Click on any author or publisher name to view their complete bibliography/catalog
- **Multi-Author Support**: Books can have multiple authors with different roles (author, editor, translator)
- **Search Functionality**: Search across titles, authors, publishers, and classification numbers
- **Reading Status Tracking**: Track books as unread, currently reading, or read

## Technology Stack

### Backend
- **Node.js** with Express framework
- **SQLite** database with relational schema
- RESTful API design

### Frontend
- **Vanilla HTML/CSS/JavaScript** (no frameworks)
- Single Page Application (SPA) pattern
- Responsive design

### Database Schema
- `books` table with LCC number as primary key
- `authors` and `publishers` tables with biographical information
- `book_authors` junction table supporting many-to-many relationships with role tracking

## Project Structure

```
├── client/
│   ├── index.html          # Main application interface
│   ├── style.css           # Application styling
│   └── script.js           # Client-side functionality
├── server/
│   ├── server.js           # Express server setup
│   ├── database.js         # Database operations and schema
│   ├── routes/
│   │   └── books.js        # API endpoints
│   └── library.db          # SQLite database file
├── package.json            # Node.js dependencies
└── README.md
```

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   node server/server.js
   ```
4. Open browser to `http://localhost:3000`

## Usage

### Adding Books
1. Navigate to "Add Book" tab
2. Enter LCC number (looked up from Library of Congress)
3. Add title, publication year, and reading status
4. Select authors and publishers from dropdowns, or create new ones
5. Support for multiple authors with role designations

### Managing Authors/Publishers
- Use "Manage Authors" and "Manage Publishers" tabs to add new entities
- Click on any author or publisher name throughout the app to view their profile
- Profiles show complete bibliographies/catalogs with books sorted by LCC number

### Browsing and Searching
- "Browse All Books" displays complete collection sorted by LCC number
- Search functionality works across all fields
- Click "View" on any book for detailed information

## Academic Workflow Integration

This application was designed to complement an academic research workflow:

- **LCC Integration**: Uses official Library of Congress classification numbers
- **Subject Organization**: Books grouped by academic discipline via LCC sorting
- **Scholarly Roles**: Distinguishes between authors, editors, and translators
- **Research-Friendly**: Profile views enable exploration of author bibliographies and publisher catalogs

## Development Notes

This project demonstrates several software engineering concepts:

- Relational database design and normalization
- RESTful API architecture
- Asynchronous JavaScript programming
- Single Page Application patterns
- Academic domain modeling in software

The codebase evolved from a simple flat-file structure to a normalized relational system, illustrating the progression from basic web development to more sophisticated data architecture.

## Future Enhancements

Potential improvements could include:
- Integration with library APIs for automated metadata retrieval
- Advanced search filters by date range, subject classification, or reading status
- Data visualization of collection statistics
- Export functionality for bibliographic citations
- User authentication for multi-user environments

## License

This project was created for personal use and learning purposes.