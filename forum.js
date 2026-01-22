document.addEventListener('DOMContentLoaded', function() {

    const requestEventBtn = document.getElementById('requestEventBtn');
    if (requestEventBtn) {
        requestEventBtn.addEventListener('click', function() {
            const currentUser = getCurrentUser();
            if (!currentUser) {
                alert('Please login to request an event');
                window.location.href = 'login.html';
                return;
            }
            // Displays the modal
            document.getElementById('eventRequestModal').style.display = 'block';
        });
    }
    loadForums();
    loadPosts();
    
    const urlParams = new URLSearchParams(window.location.search);
    const forumId = urlParams.get('forum');
    if (forumId) {
        loadSingleForum(forumId);
    }
    
    // Set up register button for events
    const registerBtn = document.getElementById('register');
    if (registerBtn) {
        registerBtn.addEventListener('click', function() {
            const currentUser = getCurrentUser();
            if (!currentUser) {
                alert('Please login to register for this event');
                window.location.href = 'login.html';
                return;
            }
                        alert('You have successfully registered for the Pet Socialization Day!');
            
            // Update UI to show registration
            this.textContent = 'Registered';
            this.style.backgroundColor = '#10B981'; // Green color
            this.disabled = true;
        });
    }

    if (document.getElementById('eventsContainer')) {
        loadEvents();
    }
});

const events = JSON.parse(localStorage.getItem('events')) || [];

function loadForums() {
    const forums = JSON.parse(localStorage.getItem('forums')) || [];
    const groupsGrid = document.getElementById('groupsGrid');
    const currentUser = getCurrentUser();
    
    groupsGrid.innerHTML = forums.map(forum => {
        const isAdmin = currentUser && currentUser.isAdmin;
        const isMember = forum.members && forum.members.includes(currentUser?.email);
        
        return `
        <div class="group-card">
            <h4>${forum.name}</h4>
            <div class="group-meta">
                <span>${forum.members?.length || 0} members</span>
                <span>${forum.category}</span>
            </div>
            <p class="group-description">${forum.description}</p>
            <div class="group-tags">
                ${forum.tags ? forum.tags.map(tag => `
                    <span class="group-tag">${tag}</span>
                `).join('') : ''}
            </div>
            <div class="group-actions">
                <span>Created by ${forum.createdBy}</span>
                ${isAdmin ? `
                    <button onclick="editForum('${forum.id}')" class="secondary-button small">Edit</button>
                ` : `
                    <button onclick="joinForum('${forum.id}', this)" class="secondary-button small">
                        ${isMember ? 'Joined' : 'Join'}
                    </button>
                `}
            </div>
        </div>
        `;
    }).join('');
}

function joinForum(forumId, button) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Please login to join this forum');
        window.location.href = 'login.html';
        return;
    }
    
    const forums = JSON.parse(localStorage.getItem('forums')) || [];
    const forumIndex = forums.findIndex(f => f.id === forumId);
    
    if (forumIndex !== -1) {
        const forum = forums[forumIndex];
        
        // Initialize members array if it doesn't exist
        if (!forum.members) {
            forum.members = [];
        }
        
        // Check if user is already a member
        const isMember = forum.members.includes(currentUser.email);
        
        if (isMember) {
            // Leave forum
            forum.members = forum.members.filter(email => email !== currentUser.email);
            button.textContent = 'Join';
            button.style.backgroundColor = ''; // Reset color
        } else {
            // Join forum
            forum.members.push(currentUser.email);
            button.textContent = 'Joined';
            button.style.backgroundColor = '#10B981'; // Green color
        }
        
        // Save back to localStorage
        localStorage.setItem('forums', JSON.stringify(forums));
        
        // Update the members count display
        const membersCount = document.querySelector(`.group-card[data-id="${forumId}"] .group-meta span:first-child`);
        if (membersCount) {
            membersCount.textContent = `${forum.members.length} members`;
        }
    }
}

function showEventDetails(event) {
    const modal = document.getElementById('eventDetailModal');
    const modalContent = document.getElementById('eventDetailContent');
    const enrollBtn = document.getElementById('enrollBtn');
    const enrollStatus = document.getElementById('enrollmentStatus');
    const body = document.body;

    if (!modal || !modalContent || !enrollBtn) {
        console.error("Event detail modal elements not found!");
        return;
    }

    // Populate modal content
    modalContent.innerHTML = `
        <h3>${event.title}</h3>
        <div class="event-details">
            <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${event.time || 'N/A'}</p>
            <p><strong>Location:</strong> ${event.location || 'N/A'}</p>
            <p><strong>Description:</strong> ${event.description || 'No description available.'}</p>
            <p><strong>Participants:</strong> ${event.participants ? event.participants.length : 0}${event.maxParticipants ? ` / ${event.maxParticipants}` : ''}</p>
        </div>
    `;

    // Update enrollment button status and functionality
    if (isUserEnrolled(event.id)) {
        enrollBtn.textContent = 'Already Enrolled';
        enrollBtn.disabled = true;
        enrollBtn.style.backgroundColor = '#10B981'; // Or use a CSS class
    } else {
        enrollBtn.textContent = 'Enroll in Event';
        enrollBtn.disabled = false;
        enrollBtn.style.backgroundColor = ''; // Reset style or use CSS class
    }

    // Clear previous status message
    if (enrollStatus) enrollStatus.textContent = '';

    // Set the event listener for the enroll button *specifically for this event*
    // Clone the button and replace it to remove previous event listeners
    const newEnrollBtn = enrollBtn.cloneNode(true);
    enrollBtn.parentNode.replaceChild(newEnrollBtn, enrollBtn);
    newEnrollBtn.addEventListener('click', () => enrollInEvent(event.id, newEnrollBtn));


    // Display the modal
    modal.classList.add('active'); // Add 'active' class
    body.classList.add('modal-open'); // Add class to body to prevent background scroll

}

function isUserEnrolled(eventId) {
    const currentUser = getCurrentUser();
    if (!currentUser) return false;

    const events = JSON.parse(localStorage.getItem('events')) || [];
    const event = events.find(e => e.id === eventId);
    // Ensure participants array exists before checking includes
    return event && event.participants && Array.isArray(event.participants) && event.participants.includes(currentUser.email);
}

function enrollInEvent(eventId, button) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Please login to enroll in events');
        window.location.href = 'login.html';
        return;
    }

    const events = JSON.parse(localStorage.getItem('events')) || [];
    const eventIndex = events.findIndex(e => e.id === eventId);

    if (eventIndex !== -1) {
        const event = events[eventIndex];
        // Initialize participants array if it doesn't exist or is not an array
        if (!event.participants || !Array.isArray(event.participants)) {
            event.participants = [];
        }

        if (event.participants.includes(currentUser.email)) {
            alert('You are already enrolled in this event!');
            return;
        }

        if (event.maxParticipants && event.participants.length >= event.maxParticipants) {
            alert('This event is already full!');
            return;
        }

        event.participants.push(currentUser.email);
        localStorage.setItem('events', JSON.stringify(events));

        // Update button state
        if(button) {
            button.textContent = 'Already Enrolled';
            button.disabled = true;
            button.style.backgroundColor = '#10B981'; // Or use a CSS class
        }

        // Update the details view immediately (optional)
        const participantCountElement = document.querySelector('#eventDetailContent .event-details p:last-child');
        if (participantCountElement) {
             participantCountElement.textContent = `Participants: ${event.participants.length}${event.maxParticipants ? ` / ${event.maxParticipants}` : ''}`;
        }

    } else {
        console.error("Event not found for enrollment:", eventId);
        alert("Error enrolling in event. Event not found.");
    }
}

function showAddEventModal(date) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h3>Add New Event</h3>
            <form id="eventForm">
                <input type="hidden" id="eventDate" value="${date.toISOString().split('T')[0]}">
                <div class="form-group">
                    <label for="eventTitle">Title</label>
                    <input type="text" id="eventTitle" required>
                </div>
                <div class="form-group">
                    <label for="eventDescription">Description</label>
                    <textarea id="eventDescription" rows="3" required></textarea>
                </div>
                <div class="form-group">
                    <label for="eventLocation">Location</label>
                    <input type="text" id="eventLocation" required>
                </div>
                <div class="form-group">
                    <label for="eventTime">Time</label>
                    <input type="text" id="eventTime" required>
                </div>
                <button type="submit" class="primary-button">Save Event</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    const form = modal.querySelector('#eventForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        saveEvent({
            id: Date.now().toString(),
            date: document.getElementById('eventDate').value,
            title: document.getElementById('eventTitle').value,
            description: document.getElementById('eventDescription').value,
            location: document.getElementById('eventLocation').value,
            time: document.getElementById('eventTime').value
        });
        modal.remove();
    });
}

function saveEvent(event) {
    const events = JSON.parse(localStorage.getItem('calendarEvents')) || [];
    events.push(event);
    localStorage.setItem('calendarEvents', JSON.stringify(events));
    initializeCalendar(); // Refresh the calendar
}

function editEvent(eventId) {
    const events = JSON.parse(localStorage.getItem('calendarEvents')) || [];
    const event = events.find(e => e.id === eventId);
    if (!event) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h3>Edit Event</h3>
            <form id="editEventForm">
                <input type="hidden" id="editEventId" value="${event.id}">
                <div class="form-group">
                    <label for="editEventTitle">Title</label>
                    <input type="text" id="editEventTitle" value="${event.title}" required>
                </div>
                <div class="form-group">
                    <label for="editEventDate">Date</label>
                    <input type="date" id="editEventDate" value="${event.date}" required>
                </div>
                <div class="form-group">
                    <label for="editEventDescription">Description</label>
                    <textarea id="editEventDescription" rows="3" required>${event.description}</textarea>
                </div>
                <div class="form-group">
                    <label for="editEventLocation">Location</label>
                    <input type="text" id="editEventLocation" value="${event.location}" required>
                </div>
                <div class="form-group">
                    <label for="editEventTime">Time</label>
                    <input type="text" id="editEventTime" value="${event.time}" required>
                </div>
                <button type="submit" class="primary-button">Save Changes</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    const form = modal.querySelector('#editEventForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const updatedEvent = {
            id: document.getElementById('editEventId').value,
            date: document.getElementById('editEventDate').value,
            title: document.getElementById('editEventTitle').value,
            description: document.getElementById('editEventDescription').value,
            location: document.getElementById('editEventLocation').value,
            time: document.getElementById('editEventTime').value
        };
        
        updateEvent(updatedEvent);
        modal.remove();
    });
}

function updateEvent(updatedEvent) {
    let events = JSON.parse(localStorage.getItem('calendarEvents')) || [];
    events = events.map(e => e.id === updatedEvent.id ? updatedEvent : e);
    localStorage.setItem('calendarEvents', JSON.stringify(events));
    initializeCalendar(); // Refresh the calendar
}

function deleteEvent(eventId) {
    if (confirm('Are you sure you want to delete this event?')) {
        let events = JSON.parse(localStorage.getItem('calendarEvents')) || [];
        events = events.filter(e => e.id !== eventId);
        localStorage.setItem('calendarEvents', JSON.stringify(events));
        initializeCalendar(); // Refresh the calendar
    }
}

function loadPosts() {
    const postsContainer = document.getElementById('postsContainer');
    if (!postsContainer) return; // Exit if container doesn't exist
    
    const posts = JSON.parse(localStorage.getItem('forumPosts')) || [];
    
    // Get the 10 most recent posts
    const recentPosts = posts
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10);
    
    postsContainer.innerHTML = recentPosts.map(post => `
        <div class="post-card" onclick="viewPost('${post.id}')">
            <div class="post-header">
                <div class="post-author-avatar">
                    ${post.authorEmail.charAt(0).toUpperCase()}
                </div>
                <div>
                    <div class="post-author">${post.authorEmail}</div>
                    <div class="post-date">${new Date(post.createdAt).toLocaleString()}</div>
                </div>
            </div>
            <h4 class="post-title">${post.title}</h4>
            <p class="post-content">${post.content.substring(0, 200)}${post.content.length > 200 ? '...' : ''}</p>
            ${post.image ? `<img src="${post.image}" class="post-image">` : ''}
            <div class="post-actions">
                <div class="post-action">
                    <i class="far fa-comment"></i>
                    <span>${post.comments ? post.comments.length : 0} comments</span>
                </div>
                <div class="post-action">
                    <i class="far fa-heart"></i>
                    <span>${post.likes || 0} likes</span>
                </div>
            </div>
        </div>
    `).join('');
}

function showCreatePostModal() {
    const forums = JSON.parse(localStorage.getItem('forums')) || [];
    const forumSelect = document.getElementById('postForum');
    
    forumSelect.innerHTML = forums.map(forum => `
        <option value="${forum.id}">${forum.name}</option>
    `).join('');
    
    document.getElementById('postForm').reset();
    document.getElementById('postImagePreview').innerHTML = '';
    document.getElementById('postModal').style.display = 'block';
}

function createPost() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Please login to create a post');
        return;
    }
    
    const forumId = document.getElementById('postForum').value;
    const title = document.getElementById('postTitle').value;
    const content = document.getElementById('postContent').value;
    const imageInput = document.getElementById('postImage');
    
    let image = '';
    if (imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            image = e.target.result;
            savePost(forumId, title, content, image);
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        savePost(forumId, title, content, image);
    }
}

function savePost(forumId, title, content, image) {
    const currentUser = getCurrentUser();
    const posts = JSON.parse(localStorage.getItem('forumPosts')) || [];
    
    const newPost = {
        id: Date.now().toString(),
        forumId,
        title,
        content,
        image,
        authorEmail: currentUser.email,
        createdAt: Date.now(),
        likes: 0,
        comments: []
    };
    
    posts.push(newPost);
    localStorage.setItem('forumPosts', JSON.stringify(posts));
    
    closeModal('postModal');
    loadPosts();
}

function viewForum(forumId) {
    window.location.href = `forum.html?forum=${forumId}`;
}

function viewPost(postId) {
    window.location.href = `forum-post.html?post=${postId}`;
}

 // Function to open modal
    function openModal(eventData) {
        modal.style.display = 'flex';
        document.body.classList.add('blur'); // Apply blur effect
        modalContent.innerHTML = `
            <h2>${eventData.title}</h2>
            <p><strong>Date:</strong> ${new Date(eventData.date).toLocaleDateString()}</p>
            <p><strong>Location:</strong> ${eventData.location}</p>
            <p>${eventData.description}</p>
            <p><strong>Participants:</strong> ${eventData.participants ? eventData.participants.length : 'None'}${eventData.maxParticipants ? ` / ${eventData.maxParticipants}` : ''}</p>
        `;
    }


function closeModal(modalId = null) {
    if (modalId) {
        document.getElementById(modalId).style.display = 'none';
    } else {
        // Fallback for modals without ID
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => modal.style.display = 'none');
    }
    document.body.classList.remove('blur');
}

// Add this to handle the modal close button
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.modal .close, .modal-close-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });
});

    // Event listener for close button
    // closeBtn.addEventListener('click', closeModal);

    // Load events and add click listeners
    eventsContainer.innerHTML = events.map((event, index) => `
        <div class="event-card" data-index="${index}">
            <h4>${event.title}</h4>
            <p>${event.description.substring(0, 100)}...</p>
        </div>
    `).join('');

eventsContainer.addEventListener('click', function (e) {
    const card = e.target.closest('.event-card');
    if (card) {
        const index = card.dataset.index;
        openModal(events[index]);
    }
});

document.addEventListener('DOMContentLoaded', function() {
    const registerBtn = document.getElementById('register');

    registerBtn.addEventListener('click', function() {
        alert('You have successfully registered for the Pet Socialization Day!');
    });
});

// Event Request Functionality
document.addEventListener('DOMContentLoaded', function() {
    const requestEventBtn = document.getElementById('requestEventBtn');
    if (requestEventBtn) {
        requestEventBtn.addEventListener('click', function() {
            const currentUser = getCurrentUser();
            if (!currentUser) {
                alert('Please login to request an event');
                window.location.href = 'login.html';
                return;
            }
            document.getElementById('eventRequestModal').style.display = 'block';
        });
    }

    // Event Request Form Submission
    const eventRequestForm = document.getElementById('eventRequestForm');
    if (eventRequestForm) {
        eventRequestForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitEventRequest();
        });
    }
});


function submitEventRequest() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Please login to request an event');
        window.location.href = 'login.html';
        return;
    }

    const title = document.getElementById('requestEventTitle').value;
    const description = document.getElementById('requestEventDescription').value;
    const date = document.getElementById('requestEventDate').value;
    const location = document.getElementById('requestEventLocation').value;

    if (!title || !description || !date) {
        alert('Please fill in all required fields');
        return;
    }

    const requestData = {
        id: Date.now().toString(),
        title: title,
        description: description,
        date: date,
        location: location,
        time: '12:00', // Default time if not specified
        requestedBy: currentUser.email,
        status: 'pending',
        createdAt: new Date().toISOString()
    };

    const eventRequests = JSON.parse(localStorage.getItem('eventRequests')) || [];
    eventRequests.push(requestData);
    localStorage.setItem('eventRequests', JSON.stringify(eventRequests));

    closeModal('eventRequestModal');
    document.getElementById('eventRequestForm').reset();
    alert('Your event request has been submitted for admin approval!');
}

// Enhanced showEventDetails function
function showEventDetails(eventId) {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    const currentUser = getCurrentUser();
    const isParticipant = currentUser && event.participants && event.participants.includes(currentUser.email);
    
    const modalContent = `
        <h3>${event.title}</h3>
        <div class="event-meta">
            <p><i class="fas fa-calendar-alt"></i> ${new Date(event.date).toLocaleDateString()}</p>
            <p><i class="fas fa-clock"></i> ${event.time}</p>
            <p><i class="fas fa-map-marker-alt"></i> ${event.location}</p>
        </div>
        <div class="event-description">
            <h4>Description</h4>
            <p>${event.description}</p>
        </div>
        <div class="event-stats">
            <p>Participants: ${event.participants ? event.participants.length : 0}${event.maxParticipants ? `/${event.maxParticipants}` : ''}</p>
        </div>
    `;
    
    document.getElementById('eventDetailContent').innerHTML = modalContent;
    
    const enrollBtn = document.getElementById('enrollBtn');
    if (isParticipant) {
        enrollBtn.textContent = 'Already Enrolled';
        enrollBtn.disabled = true;
        enrollBtn.style.backgroundColor = '#10B981';
    } else {
        enrollBtn.textContent = 'Enroll in Event';
        enrollBtn.disabled = false;
        enrollBtn.style.backgroundColor = '';
        enrollBtn.onclick = () => enrollInEvent(eventId);
    }
    
    document.getElementById('eventDetailModal').style.display = 'block';
}

function loadEvents() {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const eventsContainer = document.getElementById('eventsContainer'); // Ensure this matches your HTML structure

    if (!eventsContainer) return; // Exit if container doesn't exist

    eventsContainer.innerHTML = events.map(event => `
        <div class="event-card">
            <h4>${event.title}</h4>
            <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
            <p><strong>Location:</strong> ${event.location}</p>
            <p>${event.description}</p>
            <p><strong>Participants:</strong> ${event.participants ? event.participants.length : 0}${event.maxParticipants ? ` / ${event.maxParticipants}` : ''}</p>
        </div>
    `).join('');
}
