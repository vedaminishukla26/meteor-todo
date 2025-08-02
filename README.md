# Todo App with Drag-and-Drop

A beautiful Meteor-based todo application with drag-and-drop functionality for reordering tasks.

## Features

- ✅ Add, edit, and delete tasks
- ✅ Mark tasks as completed
- ✅ Filter tasks by category (Personal, Work, Urgent)
- ✅ **Drag-and-drop reordering** of tasks
- ✅ Real-time updates across all clients
- ✅ Beautiful, responsive UI

## How to Use Drag-and-Drop

1. **Look for the drag handle**: Each task has a `⋮⋮` icon on the left side
2. **Click and drag**: Click on the drag handle and drag the task to a new position
3. **Visual feedback**: You'll see visual feedback during dragging:
   - The dragged item will have a blue background
   - A ghost placeholder shows where the item will be placed
   - Other items will move to make space
4. **Release to drop**: Release the mouse button to drop the task in its new position
5. **Automatic saving**: The new order is automatically saved to the database

## Getting Started

1. Install dependencies:
   ```bash
   meteor npm install
   ```

2. Start the application:
   ```bash
   meteor
   ```

3. Open your browser to `http://localhost:3000`

## Technical Details

- **Frontend**: Meteor with Blaze templating
- **Backend**: Meteor with MongoDB
- **Drag-and-Drop**: SortableJS library
- **Styling**: Custom CSS with modern design

## Troubleshooting

If drag-and-drop isn't working:

1. Check the browser console for any JavaScript errors
2. Make sure you're clicking on the drag handle (⋮⋮) and not other parts of the task
3. Try refreshing the page
4. Check that SortableJS is properly loaded (should see "Sortable initialized successfully" in console)

## Development

The drag-and-drop functionality is implemented in:
- `client/main.js` - SortableJS initialization and event handling
- `client/main.html` - HTML structure with drag handles
- `client/main.css` - Styling for drag states and visual feedback
- `imports/api/tasks.js` - Backend methods for updating task order 