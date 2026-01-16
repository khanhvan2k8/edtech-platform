"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const course_controller_1 = require("../controllers/course.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
// Protected routes
router.get('/my/enrollments', auth_middleware_1.authenticateToken, course_controller_1.getMyEnrollments);
// Public routes
router.get('/', course_controller_1.getCourses);
router.get('/:id', course_controller_1.getCourseById);
router.post('/', auth_middleware_1.authenticateToken, auth_middleware_1.isAdmin, course_controller_1.createCourse);
router.put('/:id', auth_middleware_1.authenticateToken, auth_middleware_1.isAdmin, course_controller_1.updateCourse);
exports.default = router;
