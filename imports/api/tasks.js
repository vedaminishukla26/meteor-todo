import { Mongo } from 'meteor/mongo';
import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check';

export const Tasks = new Mongo.Collection('tasks');

if (Meteor.isServer) {
  Meteor.publish('tasks', function() {
    return Tasks.find({}, { sort: { order: 1 } });
  });
}

Meteor.methods({
  async 'tasks.insert'(text, category) {
    check(text, String);
    check(category, String);
    
    if (!text || text.trim() === '') {
      throw new Meteor.Error('invalid-task', 'Task text cannot be empty');
    }

    const maxOrder = await Tasks.findOneAsync({}, { sort: { order: -1 } });
    const newOrder = maxOrder ? maxOrder.order + 1 : 1;
    
    await Tasks.insertAsync({
      text: text.trim(),
      category,
      completed: false,
      createdAt: new Date(),
      order: newOrder,
    });
  },

  async 'tasks.remove'(taskId) {
    check(taskId, String);
    await Tasks.removeAsync(taskId);
  },

  async 'tasks.setCompleted'(taskId, completed) {
    check(taskId, String);
    check(completed, Boolean);
    await Tasks.updateAsync(taskId, { $set: { completed } });
  },

  async 'tasks.updateOrder'(taskUpdates) {
    check(taskUpdates, Array);
    
    for (const update of taskUpdates) {
      check(update.id, String);
      check(update.order, Number);
      await Tasks.updateAsync(update.id, { $set: { order: update.order } });
    }
  },

  async 'tasks.updateCategory'(taskId, category) {
    check(taskId, String);
    check(category, String);
    await Tasks.updateAsync(taskId, { $set: { category } });
  }
});