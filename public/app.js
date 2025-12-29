/**
 * Krogers to Table - Frontend JavaScript
 * Handles user interactions and API communication
 */

// DOM elements
const sampleButton = document.getElementById('sampleButton');
const generateButton = document.getElementById('generateButton');
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const errorMessage = document.querySelector('.error-message');
const resultsSection = document.getElementById('resultsSection');
const groceryList = document.getElementById('groceryList');
const notesSection = document.getElementById('notesSection');
const notesList = document.getElementById('notesList');
const copyButton = document.getElementById('copyButton');

// Sample meal plan data
const sampleMealPlan = {
  monday: {
    lunch: 'Orange chicken with steamed rice, stir-fried broccoli',
    dinner: 'Grilled salmon with quinoa and roasted vegetables'
  },
  tuesday: {
    lunch: 'Grilled salmon salad with mixed greens, cherry tomatoes, and balsamic vinaigrette',
    dinner: 'Spaghetti with marinara sauce and garlic bread'
  },
  wednesday: {
    lunch: 'Chicken tacos with lettuce, tomatoes, cheese, and sour cream',
    dinner: 'Beef stir-fry with bell peppers and snow peas over rice'
  },
  thursday: {
    lunch: 'Turkey sandwich with avocado and sprouts',
    dinner: 'Homemade pizza with pepperoni, mushrooms, and mozzarella cheese'
  },
  friday: {
    lunch: 'Caesar salad with grilled chicken',
    dinner: 'Pasta primavera with seasonal vegetables'
  }
};

// Days mapping
const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
const dayLabels = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday'
};

// Initialize skip buttons
document.querySelectorAll('.skip-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    const day = this.dataset.day;
    const meal = this.dataset.meal;
    const textarea = document.querySelector(`.meal-input[data-day="${day}"][data-meal="${meal}"]`);
    
    if (textarea.classList.contains('skipped')) {
      // Un-skip: clear and enable
      textarea.value = '';
      textarea.classList.remove('skipped');
      textarea.disabled = false;
      this.classList.remove('active');
      this.textContent = 'Skip';
    } else {
      // Skip: mark as skipped and disable
      textarea.value = '';
      textarea.classList.add('skipped');
      textarea.disabled = true;
      this.classList.add('active');
      this.textContent = 'Skipped';
    }
  });
});

// Initialize drag and drop functionality
function initializeDragAndDrop() {
  const dishItems = document.querySelectorAll('.dish-item');
  const mealCells = document.querySelectorAll('.meal-cell');

  // Set up drag start for dish items
  dishItems.forEach(dish => {
    dish.addEventListener('dragstart', function(e) {
      e.dataTransfer.setData('text/plain', this.dataset.dish);
      this.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'copy';
    });

    dish.addEventListener('dragend', function(e) {
      this.classList.remove('dragging');
    });
  });

  // Set up drop zones for meal cells
  mealCells.forEach(cell => {
    cell.addEventListener('dragover', function(e) {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = 'copy';
      this.classList.add('drag-over');
    });

    cell.addEventListener('dragleave', function(e) {
      e.preventDefault();
      e.stopPropagation();
      // Only remove drag-over if we're actually leaving the cell (not entering a child)
      if (!this.contains(e.relatedTarget)) {
        this.classList.remove('drag-over');
      }
    });

    cell.addEventListener('drop', function(e) {
      e.preventDefault();
      e.stopPropagation();
      this.classList.remove('drag-over');
      
      const dishText = e.dataTransfer.getData('text/plain');
      const textarea = this.querySelector('.meal-input');
      
      // Don't drop if the cell is skipped or disabled
      if (textarea && !textarea.classList.contains('skipped') && !textarea.disabled) {
        // If there's already text, append with comma, otherwise replace
        if (textarea.value.trim()) {
          textarea.value = textarea.value.trim() + ', ' + dishText;
        } else {
          textarea.value = dishText;
        }
        
        // Trigger input event to update any listeners
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
        
        // Remove skip state if it was skipped
        const skipBtn = this.querySelector('.skip-btn');
        if (skipBtn && skipBtn.classList.contains('active')) {
          skipBtn.classList.remove('active');
          skipBtn.textContent = 'Skip';
        }
        
        // Visual feedback - briefly highlight the textarea
        textarea.style.backgroundColor = '#e7f3ff';
        setTimeout(() => {
          textarea.style.backgroundColor = '';
        }, 500);
      }
    });

    // Prevent default drag behavior on textareas inside cells
    const textarea = cell.querySelector('.meal-input');
    if (textarea) {
      textarea.addEventListener('dragstart', function(e) {
        e.stopPropagation();
      });
    }
  });
}

// Initialize drag and drop when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeDragAndDrop);
} else {
  initializeDragAndDrop();
}

// Event listeners
sampleButton.addEventListener('click', populateSampleMealPlan);
generateButton.addEventListener('click', generateGroceryList);
copyButton.addEventListener('click', copyToClipboard);

/**
 * Populate the table with sample meal plan
 */
function populateSampleMealPlan() {
  days.forEach(day => {
    const lunchInput = document.querySelector(`.meal-input[data-day="${day}"][data-meal="lunch"]`);
    const dinnerInput = document.querySelector(`.meal-input[data-day="${day}"][data-meal="dinner"]`);
    const lunchSkip = document.querySelector(`.skip-btn[data-day="${day}"][data-meal="lunch"]`);
    const dinnerSkip = document.querySelector(`.skip-btn[data-day="${day}"][data-meal="dinner"]`);
    
    if (sampleMealPlan[day]?.lunch) {
      lunchInput.value = sampleMealPlan[day].lunch;
      lunchInput.classList.remove('skipped');
      lunchInput.disabled = false;
      lunchSkip.classList.remove('active');
      lunchSkip.textContent = 'Skip';
    }
    
    if (sampleMealPlan[day]?.dinner) {
      dinnerInput.value = sampleMealPlan[day].dinner;
      dinnerInput.classList.remove('skipped');
      dinnerInput.disabled = false;
      dinnerSkip.classList.remove('active');
      dinnerSkip.textContent = 'Skip';
    }
  });
}

/**
 * Get meal plan text from table
 */
function getMealPlanText() {
  const meals = [];
  
  days.forEach(day => {
    const dayLabel = dayLabels[day];
    const lunchInput = document.querySelector(`.meal-input[data-day="${day}"][data-meal="lunch"]`);
    const dinnerInput = document.querySelector(`.meal-input[data-day="${day}"][data-meal="dinner"]`);
    
    const lunchText = lunchInput.value.trim();
    const dinnerText = dinnerInput.value.trim();
    
    if (lunchText && !lunchInput.classList.contains('skipped')) {
      meals.push(`${dayLabel} lunch: ${lunchText}`);
    }
    
    if (dinnerText && !dinnerInput.classList.contains('skipped')) {
      meals.push(`${dayLabel} dinner: ${dinnerText}`);
    }
    
    // If both meals are empty but not skipped, skip the day
    if (!lunchText && !dinnerText && !lunchInput.classList.contains('skipped') && !dinnerInput.classList.contains('skipped')) {
      // Day is empty, skip
    }
  });
  
  return meals.join('. ');
}

/**
 * Generate grocery list from meal plan
 */
async function generateGroceryList() {
  const mealPlan = getMealPlanText();
  
  if (!mealPlan || mealPlan.trim().length < 10) {
    showError('Please enter at least one meal in the table before generating the grocery list.');
    return;
  }

  // Hide previous results and errors
  hideAllStates();
  showLoading();

  try {
    const response = await fetch('/api/grocery', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ mealPlan }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error || 'Failed to generate grocery list');
    }

    displayResults(data);

  } catch (error) {
    console.error('Error:', error);
    showError(error.message || 'An unexpected error occurred. Please try again.');
  }
}

/**
 * Display the grocery list results
 */
function displayResults(data) {
  hideAllStates();
  
  const { groceryByCategory, notes } = data;
  
  // Clear previous results
  groceryList.innerHTML = '';
  
  // Define category order
  const categoryOrder = ['Produce', 'Protein', 'Pantry', 'Dairy', 'Frozen', 'Other'];
  
  // Render each category
  categoryOrder.forEach(categoryName => {
    const items = groceryByCategory[categoryName] || [];
    
    const categoryDiv = document.createElement('div');
    categoryDiv.className = 'grocery-category';
    categoryDiv.dataset.category = categoryName;
    
    const headerDiv = document.createElement('div');
    headerDiv.className = 'category-header';
    headerDiv.addEventListener('click', () => toggleCategory(categoryName));
    
    const titleSpan = document.createElement('span');
    titleSpan.className = 'category-title';
    titleSpan.textContent = categoryName;
    
    const toggleSpan = document.createElement('span');
    toggleSpan.className = 'category-toggle';
    toggleSpan.textContent = '▼';
    
    headerDiv.appendChild(titleSpan);
    headerDiv.appendChild(toggleSpan);
    
    const itemsList = document.createElement('ul');
    itemsList.className = 'category-items';
    
    if (items.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'empty-category';
      emptyLi.textContent = 'No items in this category';
      itemsList.appendChild(emptyLi);
    } else {
      items.forEach(item => {
        const li = document.createElement('li');
        li.className = 'grocery-item';
        
        const nameSpan = document.createElement('span');
        nameSpan.className = 'grocery-item-name';
        nameSpan.textContent = item.item;
        
        li.appendChild(nameSpan);
        
        if (item.quantity) {
          const quantitySpan = document.createElement('span');
          quantitySpan.className = 'grocery-item-quantity';
          quantitySpan.textContent = `(${item.quantity})`;
          li.appendChild(quantitySpan);
        }
        
        itemsList.appendChild(li);
      });
    }
    
    categoryDiv.appendChild(headerDiv);
    categoryDiv.appendChild(itemsList);
    groceryList.appendChild(categoryDiv);
  });
  
  // Display notes if available
  if (notes && notes.length > 0) {
    notesList.innerHTML = '';
    notes.forEach(note => {
      const li = document.createElement('li');
      li.textContent = note;
      notesList.appendChild(li);
    });
    notesSection.classList.remove('hidden');
  } else {
    notesSection.classList.add('hidden');
  }
  
  resultsSection.classList.remove('hidden');
}

/**
 * Toggle category collapse/expand
 */
function toggleCategory(categoryName) {
  const categoryDiv = document.querySelector(`[data-category="${categoryName}"]`);
  const itemsList = categoryDiv.querySelector('.category-items');
  const toggleSpan = categoryDiv.querySelector('.category-toggle');
  
  itemsList.classList.toggle('collapsed');
  toggleSpan.classList.toggle('collapsed');
}

/**
 * Copy grocery list to clipboard as plain text
 */
function copyToClipboard() {
  const categories = groceryList.querySelectorAll('.grocery-category');
  let text = 'GROCERY LIST\n';
  text += '='.repeat(20) + '\n\n';
  
  categories.forEach(categoryDiv => {
    const categoryTitle = categoryDiv.querySelector('.category-title').textContent;
    const items = categoryDiv.querySelectorAll('.grocery-item');
    
    text += `${categoryTitle.toUpperCase()}\n`;
    text += '-'.repeat(categoryTitle.length) + '\n';
    
    if (items.length === 0 || items[0].classList.contains('empty-category')) {
      text += '  (No items)\n';
    } else {
      items.forEach(item => {
        const name = item.querySelector('.grocery-item-name').textContent;
        const quantityEl = item.querySelector('.grocery-item-quantity');
        const quantity = quantityEl ? quantityEl.textContent : '';
        text += `  • ${name} ${quantity}\n`;
      });
    }
    
    text += '\n';
  });
  
  // Add notes if available
  if (!notesSection.classList.contains('hidden')) {
    const notes = notesList.querySelectorAll('li');
    if (notes.length > 0) {
      text += 'NOTES\n';
      text += '-'.repeat(5) + '\n';
      notes.forEach(note => {
        text += `  • ${note.textContent}\n`;
      });
    }
  }
  
  navigator.clipboard.writeText(text).then(() => {
    // Visual feedback
    const originalText = copyButton.textContent;
    copyButton.textContent = 'Copied!';
    copyButton.style.backgroundColor = '#28a745';
    
    setTimeout(() => {
      copyButton.textContent = originalText;
      copyButton.style.backgroundColor = '';
    }, 2000);
  }).catch(err => {
    console.error('Failed to copy:', err);
    alert('Failed to copy to clipboard. Please select and copy manually.');
  });
}

/**
 * Show loading state
 */
function showLoading() {
  hideAllStates();
  loadingState.classList.remove('hidden');
  generateButton.disabled = true;
}

/**
 * Show error state
 */
function showError(message) {
  hideAllStates();
  errorMessage.textContent = message;
  errorState.classList.remove('hidden');
  generateButton.disabled = false;
}

/**
 * Hide all states (loading, error, results)
 */
function hideAllStates() {
  loadingState.classList.add('hidden');
  errorState.classList.add('hidden');
  resultsSection.classList.add('hidden');
  generateButton.disabled = false;
}
