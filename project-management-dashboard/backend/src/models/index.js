const User = require('./User');
const Project = require('./Project');
const Task = require('./Task');

// User <-> Project (many-to-many for members)
User.belongsToMany(Project, { through: 'ProjectMembers', as: 'projects' });
Project.belongsToMany(User, { through: 'ProjectMembers', as: 'members' });

// Project owner
Project.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });
User.hasMany(Project, { foreignKey: 'ownerId', as: 'ownedProjects' });

// Task <-> Project
Project.hasMany(Task, { foreignKey: 'projectId', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

// Task assignee
Task.belongsTo(User, { foreignKey: 'assigneeId', as: 'assignee' });
Task.belongsTo(User, { foreignKey: 'creatorId', as: 'creator' });

module.exports = { User, Project, Task };
