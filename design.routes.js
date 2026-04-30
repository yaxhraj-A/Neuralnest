const express = require('express');
const designController = require('../controllers/design.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();

// Protect all routes after this middleware
router.use(authController.protect);

router
  .route('/')
  .get(designController.getAllDesigns)
  .post(designController.createDesign);

router
  .route('/:id')
  .get(designController.getDesign)
  .patch(designController.updateDesign)
  .delete(designController.deleteDesign);

// AI routes
router.post('/:id/optimize', designController.optimizeDesign);
router.post('/:id/alternatives', designController.generateAlternatives);

module.exports = router;