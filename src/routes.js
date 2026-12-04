
import express from 'express';

import {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    projectValidation
} from './controllers/projects.js';

import {
    showOrganizationsPage,
    showOrganizationDetailsPage,
    showNewOrganizationForm,
    processNewOrganizationForm,
    organizationValidation,
    showEditOrganizationForm ,
    processEditOrganizationForm
} from './controllers/organizations.js';

import {
    showCategoriesPage,
    showCategoryDetailsPage
} from './controllers/categories.js';

const router = express.Router();

router.get('/new-project', showNewProjectForm);

router.post(
    '/new-project',
    projectValidation,
    processNewProjectForm
);

// Route to process the new project form
router.post('/new-project', processNewProjectForm);

// Upcoming service projects
router.get('/projects', showProjectsPage);

// Details of a single service project
router.get('/project/:id', showProjectDetailsPage);

// List all organizations
router.get('/organizations', showOrganizationsPage);

// Organization details
router.get('/organization/:id', showOrganizationDetailsPage);

// List all categories
router.get('/categories', showCategoriesPage);

// Details of a single category
router.get('/category/:id', showCategoryDetailsPage);

// Display the new organization form
router.get('/new-organization', showNewOrganizationForm);

// Route to display the edit organization form
router.get('/edit-organization/:id', showEditOrganizationForm);

// Route to handle the edit organization form submission
// Route to handle the edit organization form submission
router.post('/edit-organization/:id', organizationValidation, processEditOrganizationForm);

// Validate and process the submitted organization form
router.post(
    '/new-organization',
    organizationValidation,
    processNewOrganizationForm
);

export default router;
