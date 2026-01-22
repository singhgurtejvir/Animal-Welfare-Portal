// Blog functionality
class BlogManager {
  constructor() {
    this.posts = JSON.parse(localStorage.getItem('posts')) || [];
    this.currentUser = null;
    this.modal = document.getElementById('postModal');
    this.modalContent = document.getElementById('modalPostContent');
    this.modalCloseBtn = document.querySelector('.modal-close-btn');
  }

  init() {
      this.currentUser = this.getCurrentUser();
      this.setupEventListeners();
      this.displayPosts();
  }

  getCurrentUser() {
      return JSON.parse(localStorage.getItem('currentUser'));
  }

  createPost(title, category, content, images) {
      const post = {
          id: Date.now().toString(),
          title,
          category,
          content,
          images,
          authorEmail: this.currentUser.email,
          createdAt: new Date().toISOString()
      };

      // Save to localStorage
      this.posts.unshift(post);
      localStorage.setItem('posts', JSON.stringify(this.posts));
      return post;
  }

  displayPosts() {
      const blogGrid = document.querySelector('.blog-grid');
      if (!blogGrid) return;

      const postsHTML = this.posts.map(post => `
          <article class="blog-card" data-post-id="${post.id}">
              ${post.images && post.images.length > 0 ?
                  `<img src="${post.images[0]}" alt="${post.title}" class="post-image">` :
                  ''}
              <div class="post-content">
                  <span class="category">${post.category}</span>
                  <h3>${post.title}</h3>
                  <div class="post-excerpt">${this.truncateHTML(post.content, 150)}</div>
                  <div class="post-meta">
                      <span class="author">By ${post.authorEmail}</span>
                      <span class="date">${new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>
              </div>
          </article>
      `).join('');

      blogGrid.innerHTML = postsHTML;

      // Add click event listeners to each blog card to show the modal
      blogGrid.querySelectorAll('.blog-card').forEach(card => {
          card.addEventListener('click', () => {
              const postId = card.getAttribute('data-post-id');
              this.showPostModal(postId);
          });
      });
  }

  showPostModal(postId) {
      const post = this.posts.find(p => p.id === postId);
      if (!post) return;

      this.modalContent.innerHTML = `
          ${post.images && post.images.length > 0 ?
              `<div class="modal-image-container">
                  <img src="${post.images[0]}" alt="${post.title}" class="modal-image">
              </div>` :
              ''}
          <div class="modal-body">
              <span class="category">${post.category}</span>
              <h2>${post.title}</h2>
              <div class="post-meta">
                  <span class="author">By ${post.authorEmail}</span>
                  <span class="date">${new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
              <div class="post-content">${post.content}</div>
              </div>
      `;

      this.modal.style.display = "block";
      document.body.classList.add('modal-open'); // To blur the background
  }

  showPostModal(postId) {
    const post = this.posts.find(p => p.id === postId);
    if (!post) return;

    this.modalContent.innerHTML = `
        ${post.images && post.images.length > 0 ? 
            `<div class="modal-image-container">
                <img src="${post.images[0]}" alt="${post.title}" class="modal-image">
            </div>` : 
            ''}
        <div class="modal-body">
            <span class="category">${post.category}</span>
            <h2>${post.title}</h2>
            <div class="post-meta">
                <span class="author">By ${post.authorEmail}</span>
                <span class="date">${new Date(post.createdAt).toLocaleDateString()}</span>
            </div>
            <div class="post-content">${post.content}</div>
        </div>
    `;

    this.modal.style.display = "block";
    document.body.classList.add('modal-open');
    
    // Add event listener for the close button
    const closeBtn = this.modal.querySelector('.modal-close-btn');
    if (closeBtn) {
        closeBtn.onclick = () => this.closePostModal();
    }
    
    // Close when clicking outside the modal content
    this.modal.onclick = (e) => {
        if (e.target === this.modal) {
            this.closePostModal();
        }
    };
}

closePostModal() {
  this.modal.style.display = "none";
  document.body.classList.remove('modal-open');
}

  truncateHTML(html, maxLength) {
      const div = document.createElement('div');
      div.innerHTML = html;
      const text = div.textContent;
      return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
  }

  setupEventListeners() {
      const blogForm = document.querySelector('.blog-form');
      if (!blogForm) return;

      // Editor toolbar functionality (as before)
      const editor = document.querySelector('.content-editor');
      const toolbar = document.querySelector('.formatting-toolbar');

      if (toolbar) {
          toolbar.querySelectorAll('.format-btn').forEach(btn => {
              btn.addEventListener('click', () => {
                  const command = btn.title.toLowerCase();
                  document.execCommand(command, false, null);
                  editor.focus();
              });
          });

          toolbar.querySelectorAll('.format-select').forEach(select => {
              select.addEventListener('change', () => {
                  const command = select.value.includes('heading') ? 'formatBlock' : 'fontName';
                  document.execCommand(command, false, select.value);
                  editor.focus();
              });
          });
      }

      // Image upload handling (as before)
      const imageInput = document.querySelector('.image-input');
      const imagePreview = document.querySelector('.image-preview');

      if (imageInput && imagePreview) {
          imageInput.addEventListener('change', (e) => {
              const files = Array.from(e.target.files);
              imagePreview.innerHTML = '';
              files.forEach(file => {
                  const reader = new FileReader();
                  reader.onload = (e) => {
                      const img = document.createElement('img');
                      img.src = e.target.result;
                      img.style.width = '100px';
                      img.style.height = '100px';
                      img.style.objectFit = 'cover';
                      img.style.borderRadius = '0.5rem';
                      img.style.margin = '0.5rem';
                      imagePreview.appendChild(img);
                  };
                  reader.readAsDataURL(file);
              });
          });
      }

      // Form submission (as before)
      blogForm.addEventListener('submit', (e) => {
          e.preventDefault();

          if (!this.currentUser) {
              alert('Please log in to create a post');
              window.location.href = 'login.html';
              return;
          }

          const title = document.getElementById('post-title').value;
          const category = document.getElementById('category').value;
          const content = editor.innerHTML;
          const images = Array.from(imagePreview.querySelectorAll('img')).map(img => img.src);

          try {
              this.createPost(title, category, content, images);
              alert('Post created successfully!');
              window.location.href = 'blog.html';
          } catch (error) {
              alert(error.message);
          }
      });

      // Close modal functionality
      if (this.modalCloseBtn && this.modal) {
          this.modalCloseBtn.addEventListener('click', () => {
              this.closePostModal();
          });
      }

      window.addEventListener('click', (event) => {
          if (event.target === this.modal) {
              this.closePostModal();
          }
      });
  }
}

// Initialize blog manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const blogManager = new BlogManager();
  blogManager.init();
});