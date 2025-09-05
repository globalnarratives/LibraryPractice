// Library Tracker JavaScript - LCC-Centric Relational Version

// Global state
console.log('Script loaded with profile functionality');
let authors = [];
let publishers = [];
let books = [];
let currentView = 'search-view';

// DOM Elements
const views = {
    search: document.getElementById('search-view'),
    browse: document.getElementById('browse-view'),
    addBook: document.getElementById('add-book-view'),
    authors: document.getElementById('authors-view'),
    publishers: document.getElementById('publishers-view')
};

const navButtons = {
    search: document.getElementById('search-view-btn'),
    browse: document.getElementById('browse-books-btn'),
    addBook: document.getElementById('add-book-btn'),
    authors: document.getElementById('manage-authors-btn'),
    publishers: document.getElementById('manage-publishers-btn')
};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    setupNavigation();
    setupForms();
    setupModals();
    loadInitialData();
    showView('search-view');
});

// Navigation
function setupNavigation() {
    navButtons.search.addEventListener('click', () => showView('search-view'));
    navButtons.browse.addEventListener('click', () => {
        showView('browse-view');
        loadAndDisplayBooks();
    });
    navButtons.addBook.addEventListener('click', () => {
        showView('add-book-view');
        loadDropdownData();
    });
    navButtons.authors.addEventListener('click', () => {
        showView('authors-view');
        loadAuthors();
    });
    navButtons.publishers.addEventListener('click', () => {
        showView('publishers-view');
        loadPublishers();
    });
}

function showView(viewId) {
    // Hide all views
    Object.values(views).forEach(view => {
        view.classList.remove('active');
    });
    
    // Remove active class from all nav buttons
    Object.values(navButtons).forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected view
    const targetView = document.getElementById(viewId);
    if (targetView) {
        targetView.classList.add('active');
    }
    
    // Activate corresponding nav button
    const viewToButtonMap = {
        'search-view': navButtons.search,
        'browse-view': navButtons.browse,
        'add-book-view': navButtons.addBook,
        'authors-view': navButtons.authors,
        'publishers-view': navButtons.publishers
    };
    
    if (viewToButtonMap[viewId]) {
        viewToButtonMap[viewId].classList.add('active');
    }
    
    currentView = viewId;
}

// Data loading
async function loadInitialData() {
    await loadAuthors();
    await loadPublishers();
    await loadBooks();
}

async function loadBooks() {
    try {
        const response = await fetch('/api/books/');
        if (!response.ok) throw new Error('Failed to fetch books');
        books = await response.json();
    } catch (error) {
        console.error('Error loading books:', error);
        showNotification('Error loading books', 'error');
    }
}

async function loadAuthors() {
    try {
        const response = await fetch('/api/books/authors/all');
        if (!response.ok) throw new Error('Failed to fetch authors');
        authors = await response.json();
        updateAuthorDropdowns();
        displayAuthors();
    } catch (error) {
        console.error('Error loading authors:', error);
        showNotification('Error loading authors', 'error');
    }
}

async function loadPublishers() {
    try {
        const response = await fetch('/api/books/publishers/all');
        if (!response.ok) throw new Error('Failed to fetch publishers');
        publishers = await response.json();
        updatePublisherDropdowns();
        displayPublishers();
    } catch (error) {
        console.error('Error loading publishers:', error);
        showNotification('Error loading publishers', 'error');
    }
}

async function loadDropdownData() {
    await loadAuthors();
    await loadPublishers();
}

// Update dropdowns
function updateAuthorDropdowns() {
    const authorSelects = document.querySelectorAll('.author-select');
    authorSelects.forEach(select => {
        // Save current selection
        const currentValue = select.value;
        
        // Clear and repopulate
        select.innerHTML = '<option value="">Select an author...</option>';
        authors.forEach(author => {
            const option = document.createElement('option');
            option.value = author.id;
            option.textContent = `${author.last_name}, ${author.first_name}`;
            select.appendChild(option);
        });
        
        // Restore selection if it still exists
        if (currentValue) {
            select.value = currentValue;
        }
    });
}

function updatePublisherDropdowns() {
    const publisherSelects = document.querySelectorAll('#book-publisher');
    publisherSelects.forEach(select => {
        // Save current selection
        const currentValue = select.value;
        
        // Clear and repopulate
        select.innerHTML = '<option value="">Select a publisher...</option>';
        publishers.forEach(publisher => {
            const option = document.createElement('option');
            option.value = publisher.id;
            option.textContent = publisher.name;
            select.appendChild(option);
        });
        
        // Restore selection if it still exists
        if (currentValue) {
            select.value = currentValue;
        }
    });
}

// Forms setup
function setupForms() {
    // Book form
    const bookForm = document.getElementById('book-form');
    bookForm.addEventListener('submit', handleBookSubmit);
    
    // Author form
    const authorForm = document.getElementById('author-form');
    authorForm.addEventListener('submit', handleAuthorSubmit);
    
    // Publisher form
    const publisherForm = document.getElementById('publisher-form');
    publisherForm.addEventListener('submit', handlePublisherSubmit);
    
    // Quick forms
    const quickAuthorForm = document.getElementById('quick-author-form');
    quickAuthorForm.addEventListener('submit', handleQuickAuthorSubmit);
    
    const quickPublisherForm = document.getElementById('quick-publisher-form');
    quickPublisherForm.addEventListener('submit', handleQuickPublisherSubmit);
    
    // Add another author button
    const addAuthorBtn = document.getElementById('add-another-author');
    addAuthorBtn.addEventListener('click', addAuthorEntry);
    
    // Quick add buttons
    const quickAddAuthor = document.getElementById('quick-add-author');
    quickAddAuthor.addEventListener('click', () => showModal('quick-author-modal'));
    
    const quickAddPublisher = document.getElementById('quick-add-publisher');
    quickAddPublisher.addEventListener('click', () => showModal('quick-publisher-modal'));
    
    // Search
    const searchForm = document.querySelector('.search');
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-submit');
    
    searchButton.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSearch();
        }
    });
    
    // Cancel buttons
    const cancelBook = document.getElementById('cancel-book');
    cancelBook.addEventListener('click', () => {
        bookForm.reset();
        resetAuthorEntries();
        showView('search-view');
    });
}

// Author entry management
function addAuthorEntry() {
    const authorsSection = document.getElementById('authors-section');
    const authorEntry = document.createElement('div');
    authorEntry.className = 'author-entry';
    
    authorEntry.innerHTML = `
        <select name="author_id" class="author-select">
            <option value="">Select an author...</option>
        </select>
        <select name="author_role" class="role-select">
            <option value="author">Author</option>
            <option value="editor">Editor</option>
            <option value="translator">Translator</option>
        </select>
        <button type="button" class="remove-author">Remove</button>
    `;
    
    // Add event listener for remove button
    const removeBtn = authorEntry.querySelector('.remove-author');
    removeBtn.addEventListener('click', () => {
        authorEntry.remove();
        updateRemoveButtons();
    });
    
    authorsSection.appendChild(authorEntry);
    updateAuthorDropdowns();
    updateRemoveButtons();
}

function updateRemoveButtons() {
    const authorEntries = document.querySelectorAll('.author-entry');
    authorEntries.forEach((entry, index) => {
        const removeBtn = entry.querySelector('.remove-author');
        if (authorEntries.length > 1) {
            removeBtn.style.display = 'block';
        } else {
            removeBtn.style.display = 'none';
        }
    });
}

function resetAuthorEntries() {
    const authorsSection = document.getElementById('authors-section');
    const authorEntries = authorsSection.querySelectorAll('.author-entry');
    
    // Remove all but the first entry
    for (let i = 1; i < authorEntries.length; i++) {
        authorEntries[i].remove();
    }
    
    // Reset the first entry
    if (authorEntries.length > 0) {
        const firstEntry = authorEntries[0];
        firstEntry.querySelector('.author-select').value = '';
        firstEntry.querySelector('.role-select').value = 'author';
    }
    
    updateRemoveButtons();
}

// Form handlers
async function handleBookSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const bookData = {
        title: formData.get('title'),
        lcc_number: formData.get('lcc_number'),
        publication_year: formData.get('publication_year') || null,
        reading_status: formData.get('reading_status'),
        publisher_id: formData.get('publisher_id') || null,
        authors: []
    };
    
    // Collect author data
    const authorEntries = document.querySelectorAll('.author-entry');
    authorEntries.forEach(entry => {
        const authorId = entry.querySelector('.author-select').value;
        const role = entry.querySelector('.role-select').value;
        
        if (authorId) {
            bookData.authors.push({
                author_id: parseInt(authorId),
                role: role
            });
        }
    });
    
    try {
        const response = await fetch('/api/books/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookData)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to add book');
        }
        
        const result = await response.json();
        showNotification('Book added successfully!', 'success');
        e.target.reset();
        resetAuthorEntries();
        await loadBooks();
        showView('browse-view');
        loadAndDisplayBooks();
        
    } catch (error) {
        console.error('Error adding book:', error);
        showNotification(error.message || 'Error adding book', 'error');
    }
}

async function handleAuthorSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const authorData = {
        first_name: formData.get('first_name'),
        last_name: formData.get('last_name'),
        bio: formData.get('bio') || null,
        birth_year: formData.get('birth_year') || null
    };
    
    try {
        const response = await fetch('/api/books/authors', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(authorData)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to add author');
        }
        
        showNotification('Author added successfully!', 'success');
        e.target.reset();
        await loadAuthors();
        
    } catch (error) {
        console.error('Error adding author:', error);
        showNotification(error.message || 'Error adding author', 'error');
    }
}

async function handlePublisherSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const publisherData = {
        name: formData.get('name'),
        location: formData.get('location') || null,
        founded_year: formData.get('founded_year') || null
    };
    
    try {
        const response = await fetch('/api/books/publishers', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(publisherData)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to add publisher');
        }
        
        showNotification('Publisher added successfully!', 'success');
        e.target.reset();
        await loadPublishers();
        
    } catch (error) {
        console.error('Error adding publisher:', error);
        showNotification(error.message || 'Error adding publisher', 'error');
    }
}

async function handleQuickAuthorSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const authorData = {
        first_name: formData.get('first_name'),
        last_name: formData.get('last_name')
    };
    
    try {
        const response = await fetch('/api/books/authors', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(authorData)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to add author');
        }
        
        const result = await response.json();
        showNotification('Author added successfully!', 'success');
        e.target.reset();
        hideModal('quick-author-modal');
        
        // Reload authors and select the new one
        await loadAuthors();
        
        // Find the first empty author select and set it to the new author
        const authorSelects = document.querySelectorAll('.author-select');
        for (let select of authorSelects) {
            if (!select.value) {
                select.value = result.author.id;
                break;
            }
        }
        
    } catch (error) {
        console.error('Error adding author:', error);
        showNotification(error.message || 'Error adding author', 'error');
    }
}

async function handleQuickPublisherSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const publisherData = {
        name: formData.get('name')
    };
    
    try {
        const response = await fetch('/api/books/publishers', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(publisherData)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to add publisher');
        }
        
        const result = await response.json();
        showNotification('Publisher added successfully!', 'success');
        e.target.reset();
        hideModal('quick-publisher-modal');
        
        // Reload publishers and select the new one
        await loadPublishers();
        document.getElementById('book-publisher').value = result.publisher.id;
        
    } catch (error) {
        console.error('Error adding publisher:', error);
        showNotification(error.message || 'Error adding publisher', 'error');
    }
}

// Search functionality
async function handleSearch() {
    const searchTerm = document.getElementById('search-input').value.trim();
    
    if (!searchTerm) {
        showNotification('Please enter a search term', 'warning');
        return;
    }
    
    try {
        const response = await fetch(`/api/books/search?q=${encodeURIComponent(searchTerm)}`);
        if (!response.ok) throw new Error('Search failed');
        
        const results = await response.json();
        displaySearchResults(results);
        
    } catch (error) {
        console.error('Error searching:', error);
        showNotification('Error performing search', 'error');
    }
}

function displaySearchResults(results) {
    const resultsContainer = document.getElementById('search-results');
    
    if (results.length === 0) {
        resultsContainer.innerHTML = '<div class="empty-state"><h3>No books found</h3><p>Try a different search term</p></div>';
        return;
    }
    
    const table = createBooksTable(results);
    resultsContainer.innerHTML = `<h3>Search Results (${results.length} found)</h3>`;
    resultsContainer.appendChild(table);
}

// Display functions
async function loadAndDisplayBooks() {
    await loadBooks();
    displayBooks(books);
}

function displayBooks(bookList) {
    const bookListContainer = document.getElementById('book-list');
    
    if (bookList.length === 0) {
        bookListContainer.innerHTML = '<div class="empty-state"><h3>No books in library</h3><p>Add your first book to get started</p></div>';
        return;
    }
    
    const table = createBooksTable(bookList);
    bookListContainer.innerHTML = `<h3>Total books: ${bookList.length}</h3>`;
    bookListContainer.appendChild(table);
}

function createBooksTable(bookList) {
    const table = document.createElement('table');
    table.className = 'book-table';
    
    table.innerHTML = `
        <thead>
            <tr>
                <th>LCC Number</th>
                <th>Author</th>
                <th>Title</th>
                <th>Publisher</th>
                <th>Year</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
        </tbody>
    `;
    
    const tbody = table.querySelector('tbody');
    
    bookList.forEach(book => {
        const row = document.createElement('tr');
        const authorDisplay = book.primary_author || 'Unknown Author';
        const publisherDisplay = book.publisher_name || 'Unknown Publisher';
        // Make author and publisher names clickable if we have IDs
        let authorCell = authorDisplay;
        let publisherCell = publisherDisplay;

        // Convert primary_author_id to number and check if valid
        const authorId = book.primary_author_id ? parseInt(book.primary_author_id) : null;
        if (authorId && authorDisplay !== 'Unknown Author') {
        authorCell = '<span class="clickable-name" onclick="showAuthorProfile(' + authorId + ')">' + authorDisplay + '</span>';
        }

        if (book.publisher_id && publisherDisplay !== 'Unknown Publisher') {
        publisherCell = '<span class="clickable-name" onclick="showPublisherProfile(' + book.publisher_id + ')">' + publisherDisplay + '</span>';
        }
        
        row.innerHTML = `
            <td class="lcc-number">${book.lcc_number}</td>
            <td>${authorCell}</td>
            <td>${book.title}</td>
            <td>${publisherCell}</td>
            <td>${book.publication_year || ''}</td>
            <td><span class="status-${book.reading_status}">${book.reading_status}</span></td>
            <td class="actions">
                <button class="view-btn" onclick="viewBook('${book.lcc_number}')">View</button>
                <button class="delete-btn" onclick="deleteBook('${book.lcc_number}')">Delete</button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
    
    return table;
}

function displayAuthors() {
    const authorsList = document.getElementById('authors-list');
    
    if (authors.length === 0) {
        authorsList.innerHTML = '<div class="empty-state"><p>No authors added yet</p></div>';
        return;
    }
    
    authorsList.innerHTML = '';
    authors.forEach(author => {
        const authorCard = document.createElement('div');
        authorCard.className = 'item-card';
        
        authorCard.innerHTML = `
            <h4>${author.last_name}, ${author.first_name}</h4>
            ${author.bio ? `<p><strong>Bio:</strong> ${author.bio}</p>` : ''}
            ${author.birth_year ? `<p><strong>Born:</strong> ${author.birth_year}</p>` : ''}
        `;
        
        authorsList.appendChild(authorCard);
    });
}

function displayPublishers() {
    const publishersList = document.getElementById('publishers-list');
    
    if (publishers.length === 0) {
        publishersList.innerHTML = '<div class="empty-state"><p>No publishers added yet</p></div>';
        return;
    }
    
    publishersList.innerHTML = '';
    publishers.forEach(publisher => {
        const publisherCard = document.createElement('div');
        publisherCard.className = 'item-card';
        
        publisherCard.innerHTML = `
            <h4>${publisher.name}</h4>
            ${publisher.location ? `<p><strong>Location:</strong> ${publisher.location}</p>` : ''}
            ${publisher.founded_year ? `<p><strong>Founded:</strong> ${publisher.founded_year}</p>` : ''}
        `;
        
        publishersList.appendChild(publisherCard);
    });
}

// Book actions
async function viewBook(lccNumber) {
    try {
        const response = await fetch(`/api/books/${encodeURIComponent(lccNumber)}`);
        if (!response.ok) throw new Error('Failed to fetch book details');
        
        const book = await response.json();
        showBookDetails(book);
        
    } catch (error) {
        console.error('Error fetching book details:', error);
        showNotification('Error loading book details', 'error');
    }
}

async function deleteBook(lccNumber) {
    if (!confirm(`Are you sure you want to delete the book with LCC number "${lccNumber}"?`)) {
        return;
    }
    
    try {
        const response = await fetch(`/api/books/${encodeURIComponent(lccNumber)}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete book');
        
        showNotification('Book deleted successfully', 'success');
        await loadBooks();
        
        // Refresh current view
        if (currentView === 'browse-view') {
            displayBooks(books);
        }
        
    } catch (error) {
        console.error('Error deleting book:', error);
        showNotification('Error deleting book', 'error');
    }
}

function showBookDetails(book) {
    const modal = document.getElementById('book-modal');
    const detailsContainer = document.getElementById('book-details');
    
    let authorsHtml = '';
    if (book.authors && book.authors.length > 0) {
        authorsHtml = book.authors.map(author => 
            `<p><strong>${author.role}:</strong> ${author.last_name}, ${author.first_name}</p>`
        ).join('');
    }
    
    detailsContainer.innerHTML = `
        <h2>${book.title}</h2>
        <p><strong>LCC Number:</strong> ${book.lcc_number}</p>
        ${authorsHtml}
        <p><strong>Publisher:</strong> ${book.publisher_name || 'Unknown'}</p>
        <p><strong>Publication Year:</strong> ${book.publication_year || 'Unknown'}</p>
        <p><strong>Reading Status:</strong> <span class="status-${book.reading_status}">${book.reading_status}</span></p>
    `;
    
    showModal('book-modal');
}

// Modal management
function setupModals() {
    const modals = document.querySelectorAll('.modal');
    
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.close');
        const cancelBtns = modal.querySelectorAll('.cancel-modal');
        
        closeBtn.addEventListener('click', () => hideModal(modal.id));
        
        cancelBtns.forEach(btn => {
            btn.addEventListener('click', () => hideModal(modal.id));
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                hideModal(modal.id);
            }
        });
    });
}

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('active');
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('active');
    
    // Reset forms in modals
    const forms = modal.querySelectorAll('form');
    forms.forEach(form => form.reset());
}

// Notifications
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Add styles
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '15px 20px',
        borderRadius: '6px',
        color: 'white',
        fontWeight: 'bold',
        zIndex: '9999',
        maxWidth: '300px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
    });
    
    // Set background color based on type
    const colors = {
        success: '#28a745',
        error: '#dc3545',
        warning: '#ffc107',
        info: '#17a2b8'
    };
    
    notification.style.backgroundColor = colors[type] || colors.info;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}

// === PROFILE VIEWS ===

async function showAuthorProfile(authorId) {
    try {
        const response = await fetch(`/api/books/authors/${authorId}`);
        if (!response.ok) throw new Error('Failed to fetch author details');
        
        const data = await response.json();
        displayAuthorProfile(data.author, data.books);
        
    } catch (error) {
        console.error('Error fetching author profile:', error);
        showNotification('Error loading author profile', 'error');
    }
}

async function showPublisherProfile(publisherId) {
    try {
        const response = await fetch(`/api/books/publishers/${publisherId}`);
        if (!response.ok) throw new Error('Failed to fetch publisher details');
        
        const data = await response.json();
        displayPublisherProfile(data.publisher, data.books);
        
    } catch (error) {
        console.error('Error fetching publisher profile:', error);
        showNotification('Error loading publisher profile', 'error');
    }
}

function displayAuthorProfile(author, books) {
    // Create or get author profile view
    let authorProfileView = document.getElementById('author-profile-view');
    if (!authorProfileView) {
        authorProfileView = document.createElement('div');
        authorProfileView.id = 'author-profile-view';
        authorProfileView.className = 'view';
        document.querySelector('.container').appendChild(authorProfileView);
        views.authorProfile = authorProfileView;
    }
    
    authorProfileView.innerHTML = `
        <button class="nav-btn" onclick="showView('authors-view')">← Back to Authors</button>
        
        <div class="profile-header">
            <h2>${author.last_name}, ${author.first_name}</h2>
            ${author.bio ? `<p class="profile-bio">${author.bio}</p>` : ''}
            ${author.birth_year ? `<p class="profile-detail"><strong>Born:</strong> ${author.birth_year}</p>` : ''}
        </div>
        
        <div class="profile-books">
            <h3>Books by ${author.first_name} ${author.last_name} (${books.length})</h3>
            <div id="author-books-list"></div>
        </div>
    `;
    
    // Display the books
    const booksContainer = authorProfileView.querySelector('#author-books-list');
    if (books.length === 0) {
        booksContainer.innerHTML = '<div class="empty-state"><p>No books found for this author</p></div>';
    } else {
        // Create a table specifically for author's books (with role info)
        const table = createAuthorBooksTable(books);
        booksContainer.appendChild(table);
    }
    
    // Store current profile info
    currentProfile = { type: 'author', id: author.id };
    
    // Show the profile view
    showView('author-profile-view');
}

function displayPublisherProfile(publisher, books) {
    // Create or get publisher profile view
    let publisherProfileView = document.getElementById('publisher-profile-view');
    if (!publisherProfileView) {
        publisherProfileView = document.createElement('div');
        publisherProfileView.id = 'publisher-profile-view';
        publisherProfileView.className = 'view';
        document.querySelector('.container').appendChild(publisherProfileView);
        views.publisherProfile = publisherProfileView;
    }
    
    publisherProfileView.innerHTML = `
        <button class="nav-btn" onclick="showView('publishers-view')">← Back to Publishers</button>
        
        <div class="profile-header">
            <h2>${publisher.name}</h2>
            ${publisher.location ? `<p class="profile-detail"><strong>Location:</strong> ${publisher.location}</p>` : ''}
            ${publisher.founded_year ? `<p class="profile-detail"><strong>Founded:</strong> ${publisher.founded_year}</p>` : ''}
        </div>
        
        <div class="profile-books">
            <h3>Books from ${publisher.name} (${books.length})</h3>
            <div id="publisher-books-list"></div>
        </div>
    `;
    
    // Display the books
    const booksContainer = publisherProfileView.querySelector('#publisher-books-list');
    if (books.length === 0) {
        booksContainer.innerHTML = '<div class="empty-state"><p>No books found for this publisher</p></div>';
    } else {
        const table = createPublisherBooksTable(books);
        booksContainer.appendChild(table);
    }
    
    // Store current profile info
    currentProfile = { type: 'publisher', id: publisher.id };
    
    // Show the profile view
    showView('publisher-profile-view');
}

function createAuthorBooksTable(books) {
    const table = document.createElement('table');
    table.className = 'book-table';
    
    table.innerHTML = `
        <thead>
            <tr>
                <th>LCC Number</th>
                <th>Title</th>
                <th>Role</th>
                <th>Publisher</th>
                <th>Year</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
        </tbody>
    `;
    
    const tbody = table.querySelector('tbody');
    
    books.forEach(book => {
        const row = document.createElement('tr');
        const publisherDisplay = book.publisher_name || 'Unknown Publisher';
        
        row.innerHTML = `
            <td class="lcc-number">${book.lcc_number}</td>
            <td>${book.title}</td>
            <td><span class="role-badge">${book.role}</span></td>
            <td>${publisherDisplay}</td>
            <td>${book.publication_year || ''}</td>
            <td><span class="status-${book.reading_status}">${book.reading_status}</span></td>
            <td class="actions">
                <button class="view-btn" onclick="viewBook('${book.lcc_number}')">View</button>
                <button class="delete-btn" onclick="deleteBook('${book.lcc_number}')">Delete</button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
    
    return table;
}

function createPublisherBooksTable(books) {
    const table = document.createElement('table');
    table.className = 'book-table';
    
    table.innerHTML = `
        <thead>
            <tr>
                <th>LCC Number</th>
                <th>Author</th>
                <th>Title</th>
                <th>Year</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
        </tbody>
    `;
    
    const tbody = table.querySelector('tbody');
    
    books.forEach(book => {
        const row = document.createElement('tr');
        const authorDisplay = book.primary_author || 'Unknown Author';
        
        row.innerHTML = `
            <td class="lcc-number">${book.lcc_number}</td>
            <td>${authorDisplay}</td>
            <td>${book.title}</td>
            <td>${book.publication_year || ''}</td>
            <td><span class="status-${book.reading_status}">${book.reading_status}</span></td>
            <td class="actions">
                <button class="view-btn" onclick="viewBook('${book.lcc_number}')">View</button>
                <button class="delete-btn" onclick="deleteBook('${book.lcc_number}')">Delete</button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
    
    return table;
}