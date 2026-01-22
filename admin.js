// Check admin authentication
document.addEventListener('DOMContentLoaded', () => {
    const currentUser = getCurrentUser();
    if (!currentUser || !currentUser.isAdmin) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('adminInfo').innerHTML = `
        <span class="admin-email">Logged in as: ${currentUser.email}</span>
    `;

    // Initialize dashboard
    loadDashboardStats();
    initializeCharts();
    loadUserTable();
    loadAdoptionTable();
    loadBlogPosts();

    // Initialize event and forum management
    loadEvents();
    loadForums();
    loadEventRequests();

    // Event form submission
    document.getElementById('eventForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const eventId = document.getElementById('eventId').value;
        const events = JSON.parse(localStorage.getItem('events')) || [];
        
        const eventData = {
            id: eventId || Date.now().toString(),
            title: document.getElementById('eventTitle').value,
            description: document.getElementById('eventDescription').value,
            date: document.getElementById('eventDate').value,
            time: document.getElementById('eventTime').value,
            location: document.getElementById('eventLocation').value,
            maxParticipants: parseInt(document.getElementById('eventMaxParticipants').value) || 0,
            createdAt: eventId ? events.find(e => e.id === eventId).createdAt : new Date().toISOString(),
            participants: eventId ? events.find(e => e.id === eventId).participants || [] : []
        };
        
        if (eventId) {
            // Update existing event
            const index = events.findIndex(e => e.id === eventId);
            if (index !== -1) {
                events[index] = eventData;
            }
        } else {
            // Add new event
            events.push(eventData);
        }
        
        localStorage.setItem('events', JSON.stringify(events));
        closeModal('eventModal');
        loadEvents();
    });
    
    // Forum form submission
    document.getElementById('forumForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const forumId = document.getElementById('forumId').value;
        const forums = JSON.parse(localStorage.getItem('forums')) || [];
        
        const forumData = {
            id: forumId || Date.now().toString(),
            name: document.getElementById('forumName').value,
            category: document.getElementById('forumCategory').value,
            description: document.getElementById('forumDescription').value,
            image: document.getElementById('forumImage').value,
            tags: document.getElementById('forumTags').value.split(',').map(tag => tag.trim()),
            members: forumId ? forums.find(f => f.id === forumId).members || [] : [],
            createdAt: forumId ? forums.find(f => f.id === forumId).createdAt : Date.now(),
            createdBy: forumId ? forums.find(f => f.id === forumId).createdBy : getCurrentUser().email
        };
        
        if (forumId) {
            // Update existing forum
            const index = forums.findIndex(f => f.id === forumId);
            if (index !== -1) {
                forums[index] = forumData;
            }
        } else {
            // Add new forum
            forums.push(forumData);
        }
        
        localStorage.setItem('forums', JSON.stringify(forums));
        closeModal('forumModal');
        loadForums();
    });
    
    // Image preview for forum image
    document.getElementById('forumImage').addEventListener('input', function() {
        const preview = document.getElementById('forumImagePreview');
        preview.src = this.value;
        preview.style.display = this.value ? 'block' : 'none';
    });

    loadForumTable();
    
    // Initialize default forums if none exist
    if (!localStorage.getItem('forums')) {
        const defaultForums = [
            {
                id: '1',
                name: 'Dog Lovers of Mumbai',
                category: 'location',
                description: 'A community for dog owners in Mumbai to share tips and organize meetups',
                tags: ['dog', 'mumbai', 'meetup'],
                members: 42,
                createdAt: Date.now() - 86400000 * 30, // 30 days ago
                createdBy: 'admin@aniwel.com'
            },
            {
                id: '2',
                name: 'Senior Pet Care',
                category: 'special-interest',
                description: 'Discussing care for older pets and special needs animals',
                tags: ['senior', 'care', 'health'],
                members: 28,
                createdAt: Date.now() - 86400000 * 14, // 14 days ago
                createdBy: 'admin@aniwel.com'
            }
        ];
        localStorage.setItem('forums', JSON.stringify(defaultForums));
    }

    loadPetCardTable();
    
    // Initialize default pet cards if none exist
    if (!localStorage.getItem('petCards')) {
        const defaultPetCards = [
            // You can add your default pet cards here
            // Example:
            {
                id: '1',
                type: 'dog',
                image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=800&q=80',
                title: 'Dogs',
                careInfo: [
                    {
                        title: 'Feeding Guidelines',
                        content: 'Puppies (under 6 months): 3-4 times daily\nAdult dogs: 2 times daily\nFresh water always available'
                    },
                    {
                        title: 'Exercise Needs',
                        content: '30-60 minutes of activity daily'
                    }
                ]
            }
        ];
        localStorage.setItem('petCards', JSON.stringify(defaultPetCards));
    }
});

// Tab switching
function switchTab(tabId) {
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');
    document.querySelector(`[onclick="switchTab('${tabId}')"]`).classList.add('active');
}

// Dashboard Stats
function loadDashboardStats() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const adoptions = JSON.parse(localStorage.getItem('adoptions')) || [];
    const blogs = JSON.parse(localStorage.getItem('blogs')) || [];

    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('totalAdoptions').textContent = adoptions.length;
    document.getElementById('totalBlogs').textContent = blogs.length;
    document.getElementById('activeUsers').textContent = users.filter(u => u.isActive).length;
}

// Initialize Charts
function initializeCharts() {
    // Activity Chart
    const activityCtx = document.getElementById('activityChart').getContext('2d');
    new Chart(activityCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'User Activity',
                data: [65, 59, 80, 81, 56, 55],
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1
            }]
        }
    });
}

// User Management
function loadUserTable() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const tbody = document.getElementById('userTableBody');
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.email}</td>
            <td>${new Date(parseInt(user.id)).toLocaleDateString()}</td>
            <td><span class="status-badge ${user.isActive ? 'active' : 'inactive'}">${user.isActive ? 'Active' : 'Inactive'}</span></td>
            <td>
                <button onclick="editUser('${user.id}')" class="action-btn edit">Edit</button>
                <button onclick="deleteUser('${user.id}')" class="action-btn delete">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Modal Functions
function showAddUserModal() {
    document.getElementById('addUserModal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// User Actions
function editUser(userId) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.id === userId);
    if (!user) return;

    // Populate the edit modal with user data
    document.getElementById('editUserEmail').value = user.email;
    document.getElementById('editUserRole').value = user.role || 'user';

    // Show the edit modal
    document.getElementById('editUserModal').style.display = 'block';

    // Handle form submission
    document.getElementById('editUserForm').onsubmit = (e) => {
        e.preventDefault();
        const updatedEmail = document.getElementById('editUserEmail').value;
        const updatedRole = document.getElementById('editUserRole').value;

        // Update the user in the array
        user.email = updatedEmail;
        user.role = updatedRole;

        // Save the updated users array back to localStorage
        localStorage.setItem('users', JSON.stringify(users));

        // Refresh the user table
        loadUserTable();
        closeModal('editUserModal');
    };
}

function loadAdoptionTable() {
    const pets = JSON.parse(localStorage.getItem('pets')) || [];
    const tbody = document.getElementById('adoptionTableBody');
    tbody.innerHTML = pets.map(pet => `
        <tr>
            <td>${pet.id}</td>
            <td>${pet.name}</td>
            <td>${pet.species}</td>
            <td><span class="status-badge ${pet.status || 'available'}">${pet.status || 'available'}</span></td>
            <td>
                <button onclick="deleteAdoption(${pet.id})" class="action-btn delete">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Delete Adoption
function deleteAdoption(petId) {
    if (confirm('Are you sure you want to delete this adoption record?')) {
        const pets = JSON.parse(localStorage.getItem('pets')) || [];
        const updatedPets = pets.filter(pet => pet.id !== petId);
        localStorage.setItem('pets', JSON.stringify(updatedPets));
        loadAdoptionTable();
        loadDashboardStats();
    }
}

function loadBlogPosts() {
    const blogs = JSON.parse(localStorage.getItem('posts')) || [];
    const blogGrid = document.getElementById('blogGrid');
    blogGrid.innerHTML = blogs.map(blog => `
        <div class="blog-card">
            <h3>${blog.title}</h3>
            <p>${blog.content}</p>
            <p>Author: ${blog.authorEmail}</p>
            <p>Created At: ${new Date(blog.createdAt).toLocaleDateString()}</p>
            <button onclick="deleteBlog('${blog.id}')" class="action-btn delete">Delete</button>
        </div>
    `).join('');
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const updatedUsers = users.filter(user => user.id !== userId);
        localStorage.setItem('users', JSON.stringify(updatedUsers));
        loadUserTable();
        loadDashboardStats();
    }
}

// Form Submissions
document.getElementById('addUserForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('newUserEmail').value;
    const password = document.getElementById('newUserPassword').value;
    const role = document.getElementById('newUserRole').value;

    try {
        const isAdmin = role === 'admin';
        const user = signup(email, password, isAdmin); // Pass isAdmin to signup
        user.role = role; // Also store the role separately if needed
        closeModal('addUserModal');
        loadUserTable();
        loadDashboardStats();
    } catch (error) {
        alert(error.message);
    }
});

function handleLogout() {
logout();
window.location.reload();
}

// Delete Adoption
function deleteAdoption(petId) {
    if (confirm('Are you sure you want to delete this adoption record?')) {
        const pets = JSON.parse(localStorage.getItem('pets')) || [];
        const updatedPets = pets.filter(pet => pet.id !== petId);
        localStorage.setItem('pets', JSON.stringify(updatedPets));
        loadAdoptionTable();
        loadDashboardStats();
    }
}

// Delete Blog
function deleteBlog(blogId) {
    if (confirm('Are you sure you want to delete this blog post?')) {
        const blogs = JSON.parse(localStorage.getItem('posts')) || [];
        const updatedBlogs = blogs.filter(blog => blog.id !== blogId);
        localStorage.setItem('posts', JSON.stringify(updatedBlogs));
        loadBlogPosts();
        loadDashboardStats();
    }
}

// Update the switchTab function to initialize analytics when the tab is clicked
function switchTab(tabId) {
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');
    document.querySelector(`[onclick="switchTab('${tabId}')"]`).classList.add('active');

    // Initialize analytics charts if the analytics tab is clicked
    if (tabId === 'analytics') {
        initializeAnalyticsCharts();
    }
}

// Pet Care Cards Management Functions

// Load Pet Cards Table
function loadPetCardTable() {
    const petCards = JSON.parse(localStorage.getItem('petCards')) || [];
    const tbody = document.getElementById('petCardTableBody');
    tbody.innerHTML = petCards.map(card => `
        <tr>
            <td>${card.id}</td>
            <td>${card.type}</td>
            <td><img src="${card.image}" alt="${card.type}" style="max-width: 100px; max-height: 60px;"></td>
            <td>
                <button onclick="editPetCard('${card.id}')" class="action-btn edit">Edit</button>
                <button onclick="deletePetCard('${card.id}')" class="action-btn delete">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Show Add Pet Card Modal
function showAddPetCardModal() {
    document.getElementById('petCardCareInfo').innerHTML = '';
    addCareInfoField(); // Add one default field
    document.getElementById('addPetCardModal').style.display = 'block';
}

// Add Care Info Field
function addCareInfoField() {
    const container = document.getElementById('petCardCareInfo');
    const fieldId = Date.now();
    container.innerHTML += `
        <div class="care-info-field" data-id="${fieldId}">
            <div class="form-group">
                <label>Section Title</label>
                <input type="text" class="care-info-title" required>
            </div>
            <div class="form-group">
                <label>Section Content</label>
                <textarea class="care-info-content" rows="3" required></textarea>
            </div>
            <button type="button" onclick="removeCareInfoField('${fieldId}')" class="admin-btn danger">Remove</button>
        </div>
    `;
}

// Add Care Info Field for Edit
function addEditCareInfoField(title = '', content = '') {
    const container = document.getElementById('editPetCardCareInfo');
    const fieldId = Date.now();
    container.innerHTML += `
        <div class="care-info-field" data-id="${fieldId}">
            <div class="form-group">
                <label>Section Title</label>
                <input type="text" class="care-info-title" value="${title}" required>
            </div>
            <div class="form-group">
                <label>Section Content</label>
                <textarea class="care-info-content" rows="3" required>${content}</textarea>
            </div>
            <button type="button" onclick="removeCareInfoField('${fieldId}', true)" class="admin-btn danger">Remove</button>
        </div>
    `;
}

// Remove Care Info Field
function removeCareInfoField(id, isEdit = false) {
    const container = isEdit ? document.getElementById('editPetCardCareInfo') : document.getElementById('petCardCareInfo');
    const field = container.querySelector(`[data-id="${id}"]`);
    if (field) field.remove();
}

// Edit Pet Card
function editPetCard(cardId) {
    const petCards = JSON.parse(localStorage.getItem('petCards')) || [];
    const card = petCards.find(c => c.id === cardId);
    if (!card) return;

    // Populate the edit modal
    document.getElementById('editPetCardId').value = card.id;
    document.getElementById('editPetCardType').value = card.type;
    document.getElementById('editPetCardImage').value = card.image;
    document.getElementById('editPetCardImagePreview').src = card.image;
    document.getElementById('editPetCardImagePreview').style.display = 'block';
    document.getElementById('editPetCardTitle').value = card.title;
    
    // Clear and repopulate care info fields
    const careInfoContainer = document.getElementById('editPetCardCareInfo');
    careInfoContainer.innerHTML = '';
    
    if (card.careInfo && card.careInfo.length > 0) {
        card.careInfo.forEach(info => {
            addEditCareInfoField(info.title, info.content);
        });
    } else {
        addEditCareInfoField();
    }

    // Show the modal
    document.getElementById('editPetCardModal').style.display = 'block';

    // Handle form submission
    document.getElementById('editPetCardForm').onsubmit = (e) => {
        e.preventDefault();
        const updatedCard = {
            id: card.id,
            type: card.type, // Don't allow changing type as it's used as identifier
            image: document.getElementById('editPetCardImage').value,
            title: document.getElementById('editPetCardTitle').value,
            careInfo: Array.from(document.querySelectorAll('#editPetCardCareInfo .care-info-field')).map(field => ({
                title: field.querySelector('.care-info-title').value,
                content: field.querySelector('.care-info-content').value
            }))
        };

        // Update the card in the array
        const index = petCards.findIndex(c => c.id === cardId);
        petCards[index] = updatedCard;

        // Save back to localStorage
        localStorage.setItem('petCards', JSON.stringify(petCards));

        // Refresh table
        loadPetCardTable();
        closeModal('editPetCardModal');
    };
}

// Delete Pet Card
function deletePetCard(cardId) {
    if (confirm('Are you sure you want to delete this pet care card? This will remove it from the homepage.')) {
        const petCards = JSON.parse(localStorage.getItem('petCards')) || [];
        const updatedCards = petCards.filter(card => card.id !== cardId);
        localStorage.setItem('petCards', JSON.stringify(updatedCards));
        loadPetCardTable();
    }
}

// Add Pet Card Form Submission
document.getElementById('addPetCardForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const newCard = {
        id: Date.now().toString(),
        type: document.getElementById('petCardType').value.toLowerCase(),
        image: document.getElementById('petCardImage').value,
        title: document.getElementById('petCardTitle').value,
        careInfo: Array.from(document.querySelectorAll('#petCardCareInfo .care-info-field')).map(field => ({
            title: field.querySelector('.care-info-title').value,
            content: field.querySelector('.care-info-content').value
        }))
    };

    const petCards = JSON.parse(localStorage.getItem('petCards')) || [];
    petCards.push(newCard);
    localStorage.setItem('petCards', JSON.stringify(petCards));

    // Reset form and close modal
    document.getElementById('addPetCardForm').reset();
    document.getElementById('petCardCareInfo').innerHTML = '';
    closeModal('addPetCardModal');
    loadPetCardTable();
});

// Image preview functionality
document.getElementById('petCardImage').addEventListener('input', function() {
    const preview = document.getElementById('petCardImagePreview');
    preview.src = this.value;
    preview.style.display = this.value ? 'block' : 'none';
});

document.getElementById('editPetCardImage').addEventListener('input', function() {
    const preview = document.getElementById('editPetCardImagePreview');
    preview.src = this.value;
    preview.style.display = this.value ? 'block' : 'none';
});

// Initialize pet card search
document.getElementById('petCardSearch').addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#petCardTableBody tr');
    
    rows.forEach(row => {
        const type = row.querySelector('td:nth-child(2)').textContent.toLowerCase();
        const isVisible = type.includes(searchTerm);
        row.style.display = isVisible ? '' : 'none';
    });
});

// Load Forums Table
function loadForumTable() {
    const forums = JSON.parse(localStorage.getItem('forums')) || [];
    const tbody = document.getElementById('forumTableBody');
    tbody.innerHTML = forums.map(forum => `
        <tr>
            <td>${forum.id}</td>
            <td>${forum.name}</td>
            <td>${forum.category}</td>
            <td>${forum.members || 0}</td>
            <td>${new Date(forum.createdAt).toLocaleDateString()}</td>
            <td>
                <button onclick="editForum('${forum.id}')" class="action-btn edit">Edit</button>
                <button onclick="deleteForum('${forum.id}')" class="action-btn delete">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Show Add Forum Modal
function showAddForumModal() {
    document.getElementById('forumModalTitle').textContent = 'Add New Forum';
    document.getElementById('forumForm').reset();
    document.getElementById('forumId').value = '';
    document.getElementById('forumImagePreview').style.display = 'none';
    document.getElementById('forumModal').style.display = 'block';
}

// Edit Forum
function editForum(forumId) {
    const forums = JSON.parse(localStorage.getItem('forums')) || [];
    const forum = forums.find(f => f.id === forumId);
    if (!forum) return;

    document.getElementById('forumModalTitle').textContent = 'Edit Forum';
    document.getElementById('forumId').value = forum.id;
    document.getElementById('forumName').value = forum.name;
    document.getElementById('forumCategory').value = forum.category;
    document.getElementById('forumDescription').value = forum.description;
    document.getElementById('forumImage').value = forum.image || '';
    document.getElementById('forumTags').value = forum.tags ? forum.tags.join(', ') : '';
    
    if (forum.image) {
        document.getElementById('forumImagePreview').src = forum.image;
        document.getElementById('forumImagePreview').style.display = 'block';
    }
    
    document.getElementById('forumModal').style.display = 'block';
}

// Delete Forum
function deleteForum(forumId) {
    if (confirm('Are you sure you want to delete this forum? All associated posts will be deleted.')) {
        let forums = JSON.parse(localStorage.getItem('forums')) || [];
        forums = forums.filter(f => f.id !== forumId);
        localStorage.setItem('forums', JSON.stringify(forums));
        
        // Also delete associated posts
        let posts = JSON.parse(localStorage.getItem('forumPosts')) || [];
        posts = posts.filter(p => p.forumId !== forumId);
        localStorage.setItem('forumPosts', JSON.stringify(posts));
        
        loadForumTable();
    }
}

// Forum Form Submission
document.getElementById('forumForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const forumId = document.getElementById('forumId').value;
    const name = document.getElementById('forumName').value;
    const category = document.getElementById('forumCategory').value;
    const description = document.getElementById('forumDescription').value;
    const image = document.getElementById('forumImage').value;
    const tags = document.getElementById('forumTags').value.split(',').map(tag => tag.trim());
    
    let forums = JSON.parse(localStorage.getItem('forums')) || [];
    
    if (forumId) {
        // Update existing forum
        const index = forums.findIndex(f => f.id === forumId);
        if (index !== -1) {
            forums[index] = {
                ...forums[index],
                name,
                category,
                description,
                image,
                tags
            };
        }
    } else {
        // Add new forum
        const newForum = {
            id: Date.now().toString(),
            name,
            category,
            description,
            image,
            tags,
            members: 0,
            createdAt: Date.now(),
            createdBy: getCurrentUser().email
        };
        forums.push(newForum);
    }
    
    localStorage.setItem('forums', JSON.stringify(forums));
    loadForumTable();
    closeModal('forumModal');
});

// Image preview for forum
document.getElementById('forumImage').addEventListener('input', function() {
    const preview = document.getElementById('forumImagePreview');
    preview.src = this.value;
    preview.style.display = this.value ? 'block' : 'none';
});

// Forum search functionality
document.getElementById('forumSearch').addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#forumTableBody tr');
    
    rows.forEach(row => {
        const name = row.querySelector('td:nth-child(2)').textContent.toLowerCase();
        const category = row.querySelector('td:nth-child(3)').textContent.toLowerCase();
        const isVisible = name.includes(searchTerm) || category.includes(searchTerm);
        row.style.display = isVisible ? '' : 'none';
    });
});
  
function saveEvent(e) {
    e.preventDefault();
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const newEvent = {
        id: Date.now().toString(),
        title: document.getElementById('eventTitle').value,
        date: document.getElementById('eventDate').value,
        description: document.getElementById('eventDescription').value,
        maxParticipants: document.getElementById('eventMaxParticipants').value,
        participants: [],
        createdAt: new Date().toISOString()
    };
    events.push(newEvent);
    localStorage.setItem('events', JSON.stringify(events));
    closeEventModal();
    loadEvents();
  }
  
function viewParticipants(eventId) {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const event = events.find(e => e.id === eventId);
    if (event) {
      const participants = event.participants.join('\n');
      alert(`Participants:\n\n${participants}`);
    }
  }
  
function deleteEvent(eventId) {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const filtered = events.filter(e => e.id !== eventId);
    localStorage.setItem('events', JSON.stringify(filtered));
    loadEvents();
  }
  
  // Update register button in forum.js
  const registerBtn = document.getElementById('register');
  if (registerBtn) {
    registerBtn.addEventListener('click', function() {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        alert('Please login to register for this event');
        window.location.href = 'login.html';
        return;
      }
      
      const events = JSON.parse(localStorage.getItem('events')) || [];
      const event = events.find(e => e.id === currentEventId); // You'll need to pass event ID
      
      if (event) {
        if (event.participants.includes(currentUser.email)) {
          alert('You are already registered!');
          return;
        }
        
        if (event.maxParticipants && event.participants.length >= event.maxParticipants) {
          alert('This event is full!');
          return;
        }
        
        event.participants.push(currentUser.email);
        localStorage.setItem('events', JSON.stringify(events));
        
        this.textContent = 'Registered';
        this.style.backgroundColor = '#10B981';
        this.disabled = true;
      }
    });
  }

function loadEvents() {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const tbody = document.getElementById('eventsTableBody');
    tbody.innerHTML = events.map(event => `
        <tr>
            <td>${event.title}</td>
            <td>${new Date(event.date).toLocaleDateString()}</td>
            <td>${event.location}</td>
            <td>${event.participants ? event.participants.length : 0}${event.maxParticipants ? `/${event.maxParticipants}` : ''}</td>
            <td>
                <button onclick="editEvent('${event.id}')" class="action-btn edit">Edit</button>
                <button onclick="deleteEvent('${event.id}')" class="action-btn delete">Delete</button>
                <button onclick="viewEventParticipants('${event.id}')" class="action-btn view">View</button>
            </td>
        </tr>
    `).join('');
}

function showAddEventModal() {
    document.getElementById('eventForm').reset();
    document.getElementById('eventId').value = '';
    document.getElementById('eventModalTitle').textContent = 'Add New Event';
    document.getElementById('eventModal').style.display = 'block';
}

function editEvent(eventId) {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    document.getElementById('eventId').value = event.id;
    document.getElementById('eventTitle').value = event.title;
    document.getElementById('eventDescription').value = event.description;
    document.getElementById('eventDate').value = event.date;
    document.getElementById('eventTime').value = event.time;
    document.getElementById('eventLocation').value = event.location;
    document.getElementById('eventMaxParticipants').value = event.maxParticipants || 0;
    
    document.getElementById('eventModalTitle').textContent = 'Edit Event';
    document.getElementById('eventModal').style.display = 'block';
}

function deleteEvent(eventId) {
    if (confirm('Are you sure you want to delete this event?')) {
        let events = JSON.parse(localStorage.getItem('events')) || [];
        events = events.filter(e => e.id !== eventId);
        localStorage.setItem('events', JSON.stringify(events));
        loadEvents();
    }
}

// Forum Management Functions
function loadForums() {
    const forums = JSON.parse(localStorage.getItem('forums')) || [];
    const tbody = document.getElementById('forumTableBody');
    tbody.innerHTML = forums.map(forum => `
        <tr>
            <td>${forum.id}</td>
            <td>${forum.name}</td>
            <td>${forum.category}</td>
            <td>${forum.members?.length || 0}</td>
            <td>${new Date(forum.createdAt).toLocaleDateString()}</td>
            <td>
                <button onclick="editForum('${forum.id}')" class="action-btn edit">Edit</button>
                <button onclick="deleteForum('${forum.id}')" class="action-btn delete">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Function to load pending event requests into the admin table
function loadEventRequests() {
    const eventRequests = JSON.parse(localStorage.getItem('eventRequests')) || [];
    const tbody = document.getElementById('eventRequestsTableBody');
    
    // Filter only pending requests
    const pendingRequests = eventRequests.filter(req => req.status === 'pending');

    if (pendingRequests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No pending event requests.</td></tr>';
        return;
    }

    tbody.innerHTML = pendingRequests.map((req, index) => `
        <tr>
            <td>${req.requestedBy}</td>
            <td>${req.title}</td>
            <td>${new Date(req.date).toLocaleDateString()}</td>
            <td>${req.location}</td>
            <td>${req.description.substring(0, 50)}${req.description.length > 50 ? '...' : ''}</td>
            <td>
                <button onclick="approveEventRequest('${req.id}')" class="action-btn approve">Approve</button>
                <button onclick="rejectEventRequest('${req.id}')" class="action-btn delete">Reject</button>
            </td>
        </tr>
    `).join('');
}

// Function to approve an event request
function approveEventRequest(requestId) {
    const eventRequests = JSON.parse(localStorage.getItem('eventRequests')) || [];
    const events = JSON.parse(localStorage.getItem('events')) || [];
    
    const requestIndex = eventRequests.findIndex(req => req.id === requestId);
    if (requestIndex === -1) return;

    const request = eventRequests[requestIndex];
    
    // Create new event from request
    const newEvent = {
        id: Date.now().toString(),
        title: request.title,
        description: request.description,
        date: request.date,
        time: request.time || '12:00',
        location: request.location,
        maxParticipants: 0, // Default to unlimited
        participants: [],
        createdAt: new Date().toISOString(),
        createdBy: request.requestedBy
    };

    // Add to events
    events.push(newEvent);
    localStorage.setItem('events', JSON.stringify(events));

    // Update request status
    eventRequests[requestIndex].status = 'approved';
    localStorage.setItem('eventRequests', JSON.stringify(eventRequests));

    // Refresh displays
    loadEvents();
    loadEventRequests();
    alert('Event approved and added to calendar!');
}

// Function to reject an event request
function rejectEventRequest(requestIndex) {
     const eventRequests = JSON.parse(localStorage.getItem('eventRequests')) || [];

    // Find the actual request based on its original index in the full array
    const pendingRequests = eventRequests.filter(req => req.status === 'pending');
     if (requestIndex < 0 || requestIndex >= pendingRequests.length) {
        console.error("Invalid request index for rejection");
        return;
    }
    const requestToReject = pendingRequests[requestIndex];
    const originalIndex = eventRequests.findIndex(req => req === requestToReject); // Find index in original array

    if (originalIndex === -1) {
        console.error("Could not find the original request to reject");
        return;
    }

    // Update the request status to 'rejected' (or remove it)
    eventRequests[originalIndex].status = 'rejected';
    // Alternatively, remove it: eventRequests.splice(originalIndex, 1);

    localStorage.setItem('eventRequests', JSON.stringify(eventRequests));

    // Reload the requests table
    loadEventRequests();

    alert('Event request rejected.');
}

function openParticipantModal(eventId) {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const event = events.find(e => e.id === eventId);

    if (!event || !event.participants || event.participants.length === 0) {
        alert('No participants found for this event.');
        return;
    }

    const modal = document.getElementById('participantModal');
    const participantList = document.getElementById('participantList');

    // Populate the participant list
    participantList.innerHTML = `
        <ul>
            ${event.participants.map(p => `<li>${p.name} (${p.email})</li>`).join('')}
        </ul>
    `;

    // Show the modal
    modal.style.display = 'block';
}

// Close the modal
document.querySelector('.modal-close-btn').addEventListener('click', () => {
    document.getElementById('participantModal').style.display = 'none';
});

// Attach export functionality to the button
document.getElementById('exportCsvBtn').addEventListener('click', () => {
    const modal = document.getElementById('participantModal');
    
    // Get the currently displayed event ID (you can store it when opening the modal)
    const eventId = modal.getAttribute('data-event-id');
    
    exportParticipantsToCSV(eventId);
});

function openParticipantModal(eventId) {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const event = events.find(e => e.id === eventId);

    if (!event || !event.participants || event.participants.length === 0) {
        alert('No participants found for this event.');
        return;
    }

    const modal = document.getElementById('participantModal');
    const participantList = document.getElementById('participantList');

    // Populate the participant list
    participantList.innerHTML = `
        <ul>
            ${event.participants.map(p => `<li>${p.name} (${p.email})</li>`).join('')}
        </ul>
    `;

    // Set data-event-id attribute for exporting CSV
    modal.setAttribute('data-event-id', eventId);

    // Show the modal
    modal.style.display = 'block';
}

function viewEventParticipants(eventId) {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    const modal = document.getElementById('participantModal');
    const participantList = document.getElementById('participantList');
    const exportBtn = document.getElementById('exportCsvBtn');

    // Set event ID for export functionality
    modal.setAttribute('data-event-id', eventId);

    // Populate participant list
    if (event.participants && event.participants.length > 0) {
        participantList.innerHTML = `
            <h3>Participants for "${event.title}"</h3>
            <div class="participant-count">
                Total: ${event.participants.length}${event.maxParticipants ? ` of ${event.maxParticipants}` : ''}
            </div>
            <ul class="participant-items">
                ${event.participants.map(p => `<li>${p}</li>`).join('')}
            </ul>
        `;
    } else {
        participantList.innerHTML = '<p>No participants yet.</p>';
    }

    // Show modal
    modal.style.display = 'block';
}

// Close modal when clicking the close button
document.querySelector('.modal-close-btn').addEventListener('click', function() {
    document.getElementById('participantModal').style.display = 'none';
});

// Close modal when clicking outside content
document.querySelector('.modal-overlay').addEventListener('click', function() {
    document.getElementById('participantModal').style.display = 'none';
});

// Export functionality
document.getElementById('exportCsvBtn').addEventListener('click', function() {
    const eventId = document.getElementById('participantModal').getAttribute('data-event-id');
    exportParticipantsToCSV(eventId);
});

function exportParticipantsToCSV(eventId) {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const event = events.find(e => e.id === eventId);
    
    if (!event || !event.participants || event.participants.length === 0) {
        alert('No participants to export');
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,Email\n";
    csvContent += event.participants.join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `participants_${event.title}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}