const express = require('express');
const router = express.Router();
const { getProjects, getProject, createProject, updateProject, deleteProject, getStats } = require('../controllers/projectController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', getProjects);
router.post('/', createProject);
router.get('/:id', getProject);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);
router.get('/:id/stats', getStats);

module.exports = router;
