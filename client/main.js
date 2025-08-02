
import { Template } from 'meteor/templating';
import { Session } from 'meteor/session';
import { Blaze } from 'meteor/blaze';
import { Tracker } from 'meteor/tracker';
import { Tasks } from '../imports/api/tasks.js';
import Sortable from 'sortablejs';
import 'meteor/jquery';
import './main.html';
import './main.css';

console.log('=== SORTABLEJS IMPORT DEBUG ===');
console.log('Sortable imported:', typeof Sortable);
console.log('Sortable constructor:', Sortable);
console.log('jQuery available:', typeof $);
console.log('Template available:', typeof Template);

Session.setDefault('selectedCategory', 'All');

Template.App.onCreated(function() {
  console.log('📡 Subscribing to tasks...');
  this.subscribe('tasks');
  
  this.autorun(() => {
    const ready = this.subscriptionsReady();
    console.log('📡 Tasks subscription ready:', ready);
    if (ready) {
      const taskCount = Tasks.find().count();
      console.log('📋 Total tasks in database:', taskCount);
    }
  });
});

Template.taskForm.events({
  'submit .new-task'(event) {
    event.preventDefault();
    
    const target = event.target;
    const text = target.text.value;
    const category = target.category.value;
    
    if (text.trim()) {
      Meteor.call('tasks.insert', text, category, (error) => {
        if (error) {
          alert('Error adding task: ' + error.message);
        } else {
          target.text.value = '';
          setTimeout(() => {
            const tasksListTemplate = Template.instance();
            if (tasksListTemplate && tasksListTemplate.initializeSortable) {
              console.log('🔄 Reinitializing Sortable after adding task');
              tasksListTemplate.initializeSortable();
            }
          }, 200);
        }
      });
    }
  },
});

Template.categoryFilter.helpers({
  categories() {
    return [
      { name: 'All' },
      { name: 'Work' },
      { name: 'Personal' },
      { name: 'Urgent' }
    ];
  },
  
  isSelected() {
    return Session.get('selectedCategory') === this.name;
  }
});

Template.categoryFilter.events({
  'click .filter-btn'(event) {
    const category = event.currentTarget.getAttribute('data-category');
    Session.set('selectedCategory', category);
  }
});

Template.taskStats.helpers({
  totalTasks() {
    return Tasks.find().count();
  },
  
  completedTasks() {
    return Tasks.find({ completed: true }).count();
  },
  
  remainingTasks() {
    return Tasks.find({ completed: false }).count();
  }
});

Template.tasksList.onCreated(function() {
  console.log('=== TASKS LIST TEMPLATE CREATED ===');
  this.subscribe('tasks');
});

Template.tasksList.onRendered(function() {
  const template = this;
  
  console.log('=== TASKS LIST TEMPLATE RENDERED ===');
  
  const initializeSortable = () => {
    console.log('=== INITIALIZING SORTABLE ===');
    
    if (typeof Sortable === 'undefined') {
      console.error('❌ Sortable is not defined! Check if sortablejs is properly imported.');
      return;
    }
    
    console.log('✅ Sortable is available:', Sortable);
    
    if (template.sortableInstance) {
      console.log('🗑️ Destroying existing Sortable instance');
      try {
        template.sortableInstance.destroy();
      } catch (error) {
        console.log('⚠️ Error destroying existing instance:', error);
      }
      template.sortableInstance = null;
    }
    
    let sortableList = template.$('.sortable-list')[0];
    if (!sortableList) {
      sortableList = template.$('ul.tasks-list')[0];
    }
    if (!sortableList) {
      sortableList = template.$('.tasks-list')[0];
    }
    
    console.log('🔍 Looking for sortable list element...');
    console.log('  - .sortable-list:', template.$('.sortable-list').length);
    console.log('  - ul.tasks-list:', template.$('ul.tasks-list').length);
    console.log('  - .tasks-list:', template.$('.tasks-list').length);
    console.log('  - All ul elements:', template.$('ul').length);
    console.log('  - Selected element:', sortableList);
    
    if (sortableList) {
      console.log('✅ Found sortable list element:', sortableList);
      console.log('📋 List children count:', sortableList.children.length);
      console.log('📋 List HTML:', sortableList.innerHTML.substring(0, 200) + '...');
      
      const dragHandles = template.$('.drag-handle');
      console.log('🔍 Found drag handles:', dragHandles.length);
      dragHandles.each(function(index) {
        console.log(`  Drag handle ${index}:`, this);
      });
      
      if (sortableList.children.length > 0) {
        try {
          template.sortableInstance = new Sortable(sortableList, {
            handle: '.drag-handle',
            animation: 150,
            ghostClass: 'ghost',
            chosenClass: 'chosen',
            dragClass: 'drag',
            
            onStart: function(evt) {
              console.log('🎯 DRAG STARTED:', evt);
              console.log('  - Item:', evt.item);
              console.log('  - Old index:', evt.oldIndex);
              console.log('  - New index:', evt.newIndex);
            },
            
            onMove: function(evt) {
              console.log('🔄 DRAG MOVING:', evt);
              return true;
            },
            
            onEnd: function(evt) {
              console.log('🏁 DRAG ENDED:', evt);
              console.log('  - Item:', evt.item);
              console.log('  - Old index:', evt.oldIndex);
              console.log('  - New index:', evt.newIndex);
              
              const taskElements = template.$('.task');
              console.log('📋 Total task elements found:', taskElements.length);
              
              const taskUpdates = [];
              
              taskElements.each(function(index) {
                const taskId = $(this).attr('data-id');
                console.log(`  Task ${index}:`, taskId, this);
                if (taskId) {
                  taskUpdates.push({
                    id: taskId,
                    order: index + 1
                  });
                }
              });
              
              console.log('📝 Task updates to send:', taskUpdates);
              
              if (taskUpdates.length > 0) {
                Meteor.call('tasks.updateOrder', taskUpdates, (error) => {
                  if (error) {
                    console.error('❌ Error updating task order:', error);
                  } else {
                    console.log('✅ Task order updated successfully');
                  }
                });
              }
            }
          });
          
          console.log('✅ Sortable initialized successfully');
          console.log('🎯 Sortable instance:', template.sortableInstance);
          
        } catch (error) {
          console.error('❌ Error creating Sortable instance:', error);
        }
      } else {
        console.log('⚠️ No tasks to sort, skipping Sortable initialization');
      }
    } else {
      console.error('❌ Sortable list element not found!');
      console.log('🔍 Available elements with .sortable-list class:', template.$('.sortable-list'));
      console.log('🔍 All list elements:', template.$('ul'));
    }
  };
  
  console.log('🚀 Initializing Sortable with delay...');
  setTimeout(() => {
    initializeSortable();
  }, 100);
  
  template.initializeSortable = initializeSortable;
  
  template.autorun(() => {
    const subscriptionReady = template.subscriptionsReady();
    const selectedCategory = Session.get('selectedCategory');
    const taskCount = Tasks.find().count();
    const listKey = `${selectedCategory}-${taskCount}`;
    
    console.log('🔄 Template autorun triggered:', {
      subscriptionReady,
      selectedCategory,
      taskCount,
      listKey
    });
    
    if (subscriptionReady) {
      if (template.currentListKey !== listKey) {
        template.currentListKey = listKey;
        
        Tracker.afterFlush(() => {
          setTimeout(() => {
            console.log('🔄 Reinitializing Sortable due to list change:', listKey);
            initializeSortable();
          }, 100);
          });
      }
    }
  });
});

Template.tasksList.onDestroyed(function() {
  if (this.sortableInstance) {
    this.sortableInstance.destroy();
    console.log('Sortable instance destroyed');
  }
});

Template.tasksList.helpers({
  isLoading() {
    return !this.subscriptionsReady();
  },
  
  tasks() {
    const selectedCategory = Session.get('selectedCategory');
    let selector = {};
    
    if (selectedCategory !== 'All') {
      selector.category = selectedCategory;
    }
    
    const tasks = Tasks.find(selector, { sort: { order: 1 } });
    console.log('📋 Tasks helper called, found tasks:', tasks.count());
    return tasks;
  },
  
  hasNoTasks() {
    const selectedCategory = Session.get('selectedCategory');
    let selector = {};
    
    if (selectedCategory !== 'All') {
      selector.category = selectedCategory;
    }
    
    const count = Tasks.find(selector).count();
    console.log('📋 Has no tasks helper called, count:', count);
    return count === 0;
  },
  
  listKey() {
    const selectedCategory = Session.get('selectedCategory');
    const taskCount = Tasks.find().count();
    const completedCount = Tasks.find({ completed: true }).count();
    
    return `${selectedCategory}-${taskCount}-${completedCount}`;
  }
});

Template.task.events({
  'click .toggle-completed'(event) {
    console.log('🔘 Checkbox clicked for task:', this._id);
    Meteor.call('tasks.setCompleted', this._id, event.target.checked);
  },
  
  'click .delete-btn'() {
    console.log('🗑️ Delete button clicked for task:', this._id);
    if (confirm('Are you sure you want to delete this task?')) {
      Meteor.call('tasks.remove', this._id, (error) => {
        if (!error) {
          setTimeout(() => {
            const tasksListTemplate = Template.parentData(1);
            if (tasksListTemplate && tasksListTemplate.initializeSortable) {
              console.log('🔄 Reinitializing Sortable after deleting task');
              tasksListTemplate.initializeSortable();
            }
          }, 200);
        }
      });
    }
  },
  
  'click .drag-handle'(event) {
    console.log('🎯 Drag handle clicked for task:', this._id);
    console.log('  - Event target:', event.target);
    console.log('  - Event currentTarget:', event.currentTarget);
    console.log('  - Event type:', event.type);
  },
  
  'click .task'(event) {
    console.log('📋 Task clicked:', this._id);
    console.log('  - Clicked element:', event.target);
    console.log('  - Is drag handle?', $(event.target).hasClass('drag-handle'));
  }
});

Meteor.startup(() => {
  console.log('Meteor startup called');
  console.log('Template.App:', Template.App);
  
  if (Template.App) {
    console.log('Template.App is available - rendering manually');
    const targetElement = document.body;
    try {
      Blaze.render(Template.App, targetElement);
      console.log('Template rendered successfully to body');
    } catch (error) {
      console.error('Error rendering template:', error);
    }
  } else {
    console.error('Template.App is not available');
  }
});