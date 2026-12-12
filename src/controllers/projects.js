import { body, validationResult } from "express-validator";

import {
  addVolunteer,
  removeVolunteer,
  checkVolunteerStatus,
} from "../models/volunteers.js";

import {
  getUpcomingProjects,
  getProjectDetails,
  createProject,
  updateProject,
} from "../models/projects.js";

import { getCategoriesByProjectId } from "../models/categories.js";

import { getAllOrganizations } from "../models/organizations.js";

const projectValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ min: 3, max: 200 })
    .withMessage("Title must be between 3 and 200 characters"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required")
    .isLength({ max: 1000 })
    .withMessage("Description must be less than 1000 characters"),

  body("location")
    .trim()
    .notEmpty()
    .withMessage("Location is required")
    .isLength({ max: 200 })
    .withMessage("Location must be less than 200 characters"),

  body("date")
    .notEmpty()
    .withMessage("Date is required")
    .isISO8601()
    .withMessage("Date must be a valid date format"),

  body("organizationId")
    .notEmpty()
    .withMessage("Organization is required")
    .isInt()
    .withMessage("Organization must be a valid integer")
    .toInt(),
];

const NUMBER_OF_UPCOMING_PROJECTS = 5;

// Display upcoming service projects
const showProjectsPage = async (req, res, next) => {
  try {
    const projects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);

    res.render("projects", {
      title: "Upcoming Service Projects",
      projects,
    });
  } catch (error) {
    next(error);
  }
};

// Display details of one service project
const showProjectDetailsPage = async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await getProjectDetails(id);

    if (!project) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const categories = await getCategoriesByProjectId(id);

    // Check whether the logged-in user has volunteered
    let isVolunteer = false;

    if (req.session.user) {
      const userId = req.session.user.user_id;

      isVolunteer = await checkVolunteerStatus(userId, id);
    }
    res.render("project", {
      title: project.title,
      project,
      categories,
      isVolunteer,
      user: req.session.user || null,
    });
  } catch (error) {
    next(error);
  }
};

// Display the new project form
const showNewProjectForm = async (req, res, next) => {
  try {
    const organizations = await getAllOrganizations();
    const title = "Add New Service Project";

    res.render("new-project", { title, organizations });
  } catch (error) {
    next(error);
  }
};

// Process the new project form
const processNewProjectForm = async (req, res) => {
  const { title, description, location, date, organizationId } = req.body;

  try {
    const newProjectId = await createProject(
      title,
      description,
      location,
      date,
      organizationId,
    );

    req.flash("success", "New service project created successfully!");
    res.redirect(`/project/${newProjectId}`);
  } catch (error) {
    console.error("Error creating new project:", error);
    req.flash("error", "There was an error creating the service project.");
    res.redirect("/new-project");
  }
};

// Display the edit project form
const showEditProjectForm = async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await getProjectDetails(id);

    if (!project) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const organizations = await getAllOrganizations();

    res.render("edit-project", {
      title: `Edit ${project.title}`,
      project,
      organizations,
    });
  } catch (error) {
    next(error);
  }
};

// Process the edit project form
const processEditProjectForm = async (req, res) => {
  const { id } = req.params;
  const { title, description, location, date, organizationId } = req.body;

  try {
    const updatedProjectId = await updateProject(
      id,
      title,
      description,
      location,
      date,
      organizationId,
    );

    req.flash("success", "Service project updated successfully!");
    res.redirect(`/project/${updatedProjectId}`);
  } catch (error) {
    console.error("Error updating service project:", error);
    req.flash("error", "There was an error updating the service project.");
    res.redirect(`/edit-project/${id}`);
  }
};

// Process volunteer signup
const volunteerForProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.session.user.user_id;

    const project = await getProjectDetails(id);

    if (!project) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const added = await addVolunteer(userId, id);

    if (added) {
      req.flash("success", "You have successfully signed up to volunteer!");
    } else {
      req.flash("info", "You are already volunteering for this project.");
    }

    res.redirect(`/project/${id}`);
  } catch (error) {
    next(error);
  }
};

// Remove volunteer signup
const removeVolunteerFromProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.session.user.user_id;

    await removeVolunteer(userId, id);

    req.flash(
      "success",
      "You have successfully removed yourself as a volunteer.",
    );

    res.redirect(`/project/${id}`);
  } catch (error) {
    next(error);
  }
};

export {
  showProjectsPage,
  showProjectDetailsPage,
  showNewProjectForm,
  processNewProjectForm,
  showEditProjectForm,
  processEditProjectForm,
  volunteerForProject,
  removeVolunteerFromProject,
  projectValidation,
};
