// Pet adoption functionality
const pets = JSON.parse(localStorage.getItem('pets')) || [];

// Check authentication status
function checkAuth() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// Initialize adoption page
document.addEventListener('DOMContentLoaded', () => {
  // Tab functionality
  const tabs = document.querySelectorAll('.tab-btn');
  const contents = document.querySelectorAll('.tab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', (event) => { // Add event parameter
      event.preventDefault(); // Prevent default button behavior
      const target = tab.dataset.tab;
      
      // Update active states
      tabs.forEach(t => t.classList.remove('active'));
      contents.forEach(c => c.classList.remove('active'));
      
      tab.classList.add('active');
      document.getElementById(target).classList.add('active');
    });
  });

  // Display pets
  displayPets();

  // List pet form handling
  const listPetForm = document.getElementById('listPetForm');
  if (listPetForm) {
    listPetForm.addEventListener('submit', handlePetListing);
  }

  // Quiz form handling
  const quizForm = document.getElementById('quizForm');
  if (quizForm) {
    quizForm.addEventListener('submit', handleQuizSubmission);
  }

  // Image upload preview
  const imageInput = document.querySelector('.image-input');
  const imagePreview = document.querySelector('.image-preview');
  
  if (imageInput && imagePreview) {
    imageInput.addEventListener('change', handleImagePreview);
  }

  // Search and filter functionality
  const searchInput = document.getElementById('petSearch');
  const speciesFilter = document.getElementById('speciesFilter');
  const ageFilter = document.getElementById('ageFilter');

  if (searchInput) {
    searchInput.addEventListener('input', filterPets);
  }
  if (speciesFilter) {
    speciesFilter.addEventListener('change', filterPets);
  }
  if (ageFilter) {
    ageFilter.addEventListener('change', filterPets);
  }
});

// Display pets in the grid
function displayPets() {
  const petsGrid = document.getElementById('petsGrid');
  if (!petsGrid) return;

  // Get pets from local storage
  const pets = JSON.parse(localStorage.getItem('pets')) || [];

  // Generate HTML for each pet
  petsGrid.innerHTML = pets.map(pet => `
    <div class="pet-card" data-species="${pet.species}" data-age="${getAgeCategory(pet.age)}">
      <img src="${pet.images[0]}" alt="${pet.name}" class="pet-image">
      <div class="pet-info">
        <h3 class="pet-name">${pet.name}</h3>
        <div class="pet-details">
          <p>${pet.species} • ${pet.age} years old</p>
          <p>${pet.description}</p>
        </div>
        <button onclick="handleAdoptRequest('${pet.id}')" class="adopt-btn">
          Adopt Me
        </button>
      </div>
    </div>
  `).join('');
}

// Handle pet listing submission
function handlePetListing(event) {
  event.preventDefault();

  // Get form values
  const name = document.getElementById('petName').value || "Unnamed Pet"; // Make name optional
  const species = document.getElementById('species').value;
  const age = document.getElementById('age').value;
  const description = document.getElementById('description').value;
  const imageInput = document.getElementById('images');
  const image = imageInput.files[0]; // Get the first file

  // Basic validation (name is optional, but other fields are required)
  if (!species || !age || !description || !image) {
    alert('Please fill in all required fields and select an image.');
    return;
  }

  // Image upload handling (store the image as a base64 string)
  const reader = new FileReader();
  reader.onload = function (e) {
    const imageData = e.target.result; // This is the base64 encoded image

    // Create pet object
    const newPet = {
      id: Date.now(), // Generate a unique ID
      name: name, // Name is optional, default to "Unnamed Pet"
      species: species === "other" ? "Other" : species, // Handle "Other" species
      age: age,
      description: description,
      images: [imageData], // Store the base64 image data in an array
    };

    // Get existing pets from local storage or initialize an empty array
    const pets = JSON.parse(localStorage.getItem('pets')) || [];

    // Add the new pet to the array
    pets.push(newPet);

    // Save the updated pets array back to local storage
    localStorage.setItem('pets', JSON.stringify(pets));

    // Update the pet display
    displayPets();

    // Reset the form
    event.target.reset();
    // Clear the image preview
    const imagePreview = document.querySelector('.image-preview');
    imagePreview.innerHTML = '';

    alert('Pet listed successfully!');
  };

  reader.onerror = function () {
    alert('There was an error reading the image.');
  };

  reader.readAsDataURL(image); // Start reading the image as a base64 string
}

// Image preview function (handleImagePreview)
function handleImagePreview(event) {
  const imageInput = event.target;
  const imagePreview = document.querySelector('.image-preview');

  if (imageInput.files && imageInput.files[0]) {
      const reader = new FileReader();

      reader.onload = function (e) {
          imagePreview.src = e.target.result;
      };

      reader.readAsDataURL(imageInput.files[0]);
  }
}

// Handle image preview
function handleImagePreview(e) {
  const files = Array.from(e.target.files);
  const preview = document.querySelector('.image-preview');
  preview.innerHTML = '';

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
      preview.appendChild(img);
    };
    reader.readAsDataURL(file);
  });
}

// Handle adoption request
function handleAdoptRequest(petId)
{
  if (!checkAuth()) return;

  const pet = pets.find(p => p.id == petId);
  if (!pet) return;

  const confirmed = confirm(`Would you like to adopt ${pet.name}?`);
  if (confirmed) {
    // In a real app, this would create an adoption request in the database
    alert(`Adoption request sent for ${pet.name}! The owner will contact you soon.`);
  }
}

// Quiz logic
function handleQuizSubmission(e) {
  e.preventDefault();
  
  const answers = {
    living: document.querySelector('input[name="living"]:checked').value,
    activity: document.querySelector('input[name="activity"]:checked').value,
    time: document.querySelector('input[name="time"]:checked').value,
    otherPets: document.querySelector('input[name="otherPets"]:checked').value,
    experience: document.querySelector('input[name="experience"]:checked').value
  };

  const result = calculatePetMatch(answers);
  displayQuizResult(result);
}

// Quiz logic
function handleQuizSubmission(e) {
  e.preventDefault();
  
  const answers = {
    living: document.querySelector('input[name="living"]:checked').value,
    activity: document.querySelector('input[name="activity"]:checked').value,
    time: document.querySelector('input[name="time"]:checked').value,
    otherPets: document.querySelector('input[name="otherPets"]:checked').value,
    experience: document.querySelector('input[name="experience"]:checked').value,
    noiseTolerance: document.querySelector('input[name="noiseTolerance"]:checked').value, // New question
    budget: document.querySelector('input[name="budget"]:checked').value // New question
  };

  const result = calculatePetMatch(answers);
  displayQuizResult(result);
}

function calculatePetMatch(answers) {
  // Enhanced matching logic
  const { living, activity, time, otherPets, experience, noiseTolerance, budget } = answers;

  // Scoring system for each pet type
  const petScores = {
    cat: 0,
    dog: 0,
    bird: 0,
    rabbit: 0,
    fish: 0,
    hamster: 0,
    guineaPig: 0,
    turtle: 0
  };

  // Scoring based on living space
  if (living === 'apartment') {
    petScores.cat += 3;
    petScores.bird += 2;
    petScores.rabbit += 2;
    petScores.fish += 3;
    petScores.hamster += 3;
    petScores.guineaPig += 2;
    petScores.turtle += 2;
  } else if (living === 'house') {
    petScores.dog += 3;
    petScores.cat += 2;
    petScores.rabbit += 2;
  }

  // Scoring based on activity level
  if (activity === 'sedentary') {
    petScores.cat += 3;
    petScores.fish += 3;
    petScores.hamster += 2;
    petScores.guineaPig += 2;
    petScores.turtle += 2;
  } else if (activity === 'moderate') {
    petScores.cat += 2;
    petScores.dog += 2;
    petScores.bird += 2;
    petScores.rabbit += 2;
  } else if (activity === 'very') {
    petScores.dog += 3;
    petScores.bird += 1;
  }

  // Scoring based on time available
  if (time === 'minimal') {
    petScores.cat += 3;
    petScores.fish += 3;
    petScores.hamster += 2;
    petScores.guineaPig += 2;
    petScores.turtle += 2;
  } else if (time === 'moderate') {
    petScores.cat += 2;
    petScores.dog += 2;
    petScores.bird += 2;
    petScores.rabbit += 2;
  } else if (time === 'lots') {
    petScores.dog += 3;
    petScores.bird += 2;
    petScores.rabbit += 2;
  }

  // Scoring based on other pets
  if (otherPets === 'cats') {
    petScores.cat += 2;
    petScores.dog -= 1;
    petScores.bird -= 1;
    petScores.rabbit -= 1;
  } else if (otherPets === 'dogs') {
    petScores.dog += 2;
    petScores.cat -= 1;
    petScores.bird -= 1;
    petScores.rabbit -= 1;
  }

  // Scoring based on experience
  if (experience === 'none') {
    petScores.cat += 2;
    petScores.fish += 3;
    petScores.hamster += 2;
    petScores.guineaPig += 2;
    petScores.turtle += 2;
  } else if (experience === 'some') {
    petScores.cat += 1;
    petScores.dog += 1;
    petScores.bird += 1;
    petScores.rabbit += 1;
  } else if (experience === 'lots') {
    petScores.dog += 2;
    petScores.bird += 2;
    petScores.rabbit += 2;
  }

  // Scoring based on noise tolerance
  if (noiseTolerance === 'low') {
    petScores.cat += 2;
    petScores.fish += 3;
    petScores.hamster += 2;
    petScores.guineaPig += 2;
    petScores.turtle += 2;
  } else if (noiseTolerance === 'moderate') {
    petScores.cat += 1;
    petScores.dog += 1;
    petScores.bird += 1;
    petScores.rabbit += 1;
  } else if (noiseTolerance === 'high') {
    petScores.dog += 2;
    petScores.bird += 2;
  }

  // Scoring based on budget
  if (budget === 'low') {
    petScores.cat += 2;
    petScores.fish += 3;
    petScores.hamster += 2;
    petScores.guineaPig += 2;
    petScores.turtle += 2;
  } else if (budget === 'moderate') {
    petScores.cat += 1;
    petScores.dog += 1;
    petScores.bird += 1;
    petScores.rabbit += 1;
  } else if (budget === 'high') {
    petScores.dog += 2;
    petScores.bird += 2;
    petScores.rabbit += 2;
  }

  // Determine the best match
  let bestMatch = { pet: 'Cat', score: petScores.cat };
  if (petScores.dog > bestMatch.score) bestMatch = { pet: 'Dog', score: petScores.dog };
  if (petScores.bird > bestMatch.score) bestMatch = { pet: 'Bird', score: petScores.bird };
  if (petScores.rabbit > bestMatch.score) bestMatch = { pet: 'Rabbit', score: petScores.rabbit };
  if (petScores.fish > bestMatch.score) bestMatch = { pet: 'Fish', score: petScores.fish };
  if (petScores.hamster > bestMatch.score) bestMatch = { pet: 'Hamster', score: petScores.hamster };
  if (petScores.guineaPig > bestMatch.score) bestMatch = { pet: 'Guinea Pig', score: petScores.guineaPig };
  if (petScores.turtle > bestMatch.score) bestMatch = { pet: 'Turtle', score: petScores.turtle };

  // Provide a reason based on the best match
  let reason = '';
  switch (bestMatch.pet) {
    case 'Cat':
      reason = 'Cats are independent, low-maintenance, and great for small spaces.';
      break;
    case 'Dog':
      reason = 'Dogs are loyal, active, and perfect for families or active individuals.';
      break;
    case 'Bird':
      reason = 'Birds are social, intelligent, and can be great companions in smaller spaces.';
      break;
    case 'Rabbit':
      reason = 'Rabbits are gentle, quiet, and adaptable to various living situations.';
      break;
    case 'Fish':
      reason = 'Fish are calming, low-maintenance, and perfect for small spaces.';
      break;
    case 'Hamster':
      reason = 'Hamsters are small, easy to care for, and great for beginners.';
      break;
    case 'Guinea Pig':
      reason = 'Guinea pigs are social, gentle, and great for families.';
      break;
    case 'Turtle':
      reason = 'Turtles are low-maintenance, long-lived, and fascinating pets.';
      break;
    default:
      reason = 'Based on your answers, we recommend a cat as a great all-around pet.';
  }

  return { pet: bestMatch.pet, reason };
}

function displayQuizResult(result) {
  const resultDiv = document.getElementById('quizResult');
  resultDiv.innerHTML = `
    <h3>Your Perfect Pet Match: ${result.pet}</h3>
    <p>${result.reason}</p>
    <button onclick="showMatchingPets('${result.pet.toLowerCase()}')" class="submit-btn">
      Show Available ${result.pet}s
    </button>
  `;
  resultDiv.classList.add('active');
}

function showMatchingPets(species) {
  document.querySelector('[data-tab="adopt"]').click();
  document.getElementById('speciesFilter').value = species;
  filterPets();
}

// Filter pets
function filterPets() {
  const searchTerm = document.getElementById('petSearch').value.toLowerCase();
  const speciesFilter = document.getElementById('speciesFilter').value;
  const ageFilter = document.getElementById('ageFilter').value;

  document.querySelectorAll('.pet-card').forEach(card => {
    const species = card.dataset.species;
    const age = card.dataset.age;
    const name = card.querySelector('.pet-name').textContent.toLowerCase();
    
    const matchesSearch = name.includes(searchTerm);
    const matchesSpecies = !speciesFilter || species === speciesFilter;
    const matchesAge = !ageFilter || age === ageFilter;

    card.style.display = matchesSearch && matchesSpecies && matchesAge ? 'block' : 'none';
  });
}

function getAgeCategory(age) {
  if (age < 1) return 'baby';
  if (age < 3) return 'young';
  if (age < 8) return 'adult';
  return 'senior';
}