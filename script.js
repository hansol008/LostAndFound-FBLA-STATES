/**
 *'localStorage' to save data so it persists even if you refresh the page.
 */

// runs when the page loads
document.addEventListener('DOMContentLoaded', () => {

    //Show Home by default
    showSection('home-section');

    // === LOGIC FOR REPORT PAGE ===
    const reportForm = document.getElementById('report-form');
    if (reportForm) {
        reportForm.addEventListener('submit', handleFormSubmit);
    }

    // === LOGIC FOR BROWSE PAGE ===
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            displayItems(searchTerm);
        });
    }
});

/**
 * Shows one section and hides the others.
 * @param {string} sectionId
 */
function showSection(sectionId) {
    // 1. Hide all sections
    const sections = ['home-section', 'report-section', 'browse-section'];
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });

    // 2. Show the selected section
    const activeSection = document.getElementById(sectionId);
    if (activeSection) {
        activeSection.classList.remove('hidden');
    }

    // 3. Special case: If showing "browse", refresh the list
    if (sectionId === 'browse-section') {
        displayItems();
    }
}

/**
 * Handles the submission of the "Report Item" form.
 */
function handleFormSubmit(event) {
    event.preventDefault(); // Prevents the page from refreshing

    // Get values from the form inputs
    const type = document.getElementById('type').value;
    const itemName = document.getElementById('item-name').value;
    const description = document.getElementById('description').value;
    const date = document.getElementById('date').value;
    const contact = document.getElementById('contact').value;

    // Handle Image Upload (Advanced: Convert image to text string)
    const imageInput = document.getElementById('image');
    let imageData = ''; // Default empty image

    if (imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            imageData = e.target.result; // This is the image as a special string
            saveItem({ type, itemName, description, date, contact, imageData });
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        saveItem({ type, itemName, description, date, contact, imageData });
    }
}

/**
 * Saves a new item object to localStorage.
 */
function saveItem(item) {
    // 1. Get existing items or start an empty list
    const existingItems = JSON.parse(localStorage.getItem('lostFoundItems')) || [];

    // 2. Add the new item to the list
    // We add a unique ID using Date.now() to track it
    item.id = Date.now();
    existingItems.push(item);

    // 3. Save the updated list back to browser storage
    localStorage.setItem('lostFoundItems', JSON.stringify(existingItems));

    // 4. Alert user and redirect
    alert('Item reported successfully!');

    // Reset form
    document.getElementById('report-form').reset();

    // Switch to Browse View
    showSection('browse-section');
}

/**
 * Displays items on the Browse page.
 * Can filter items based on a search term.
 */
function displayItems(filter = '') {
    const container = document.getElementById('items-container');
    container.innerHTML = ''; // Clear current list

    // Get items from storage
    const items = JSON.parse(localStorage.getItem('lostFoundItems')) || [];

    // Sort items: Newest first
    items.sort((a, b) => b.id - a.id);

    // If no items exist, show a message
    if (items.length === 0) {
        container.innerHTML = '<p>No items reported yet.</p>';
        return;
    }

    // Loop through each item and create HTML for it
    items.forEach(item => {
        // Simple search filter
        const textToSearch = `${item.itemName} ${item.description}`.toLowerCase();
        if (filter && !textToSearch.includes(filter)) {
            return; // Skip this item if it doesn't match search
        }

        // Create the HTML card for the item
        const card = document.createElement('div');
        card.className = 'item-card';

        // Use a placeholder image if none was uploaded
        const imgSrc = item.imageData || 'https://via.placeholder.com/100?text=No+Img';

        card.innerHTML = `
            <img src="${imgSrc}" alt="${item.itemName}">
            <div class="item-info">
                <h3>
                    <span class="tag ${item.type}">${item.type.toUpperCase()}</span>
                    ${item.itemName}
                </h3>
                <p><strong>Date:</strong> ${item.date}</p>
                <p>${item.description}</p>
                <p><strong>Contact:</strong> ${item.contact}</p>
                <!-- Add a delete button for management simulation -->
                <button onclick="deleteItem(${item.id})" style="background:none; border:none; color:red; cursor:pointer; font-size:0.8rem;">[Remove]</button>
            </div>
        `;

        container.appendChild(card);
    });
}

/**
 * Deletes an item by its ID (Simulating Admin Action)
 */
function deleteItem(id) {
    if (!confirm('Are you sure you want to remove this item?')) return;

    let items = JSON.parse(localStorage.getItem('lostFoundItems')) || [];
    items = items.filter(item => item.id !== id); // Keep only items that DONT match the ID
    localStorage.setItem('lostFoundItems', JSON.stringify(items));

    displayItems(); // Refresh the display
}
