const express = require('express');
const { getDesigners, getDesignerById } = require('../controllers/designerController');
const router = express.Router();

router.route('/').get(getDesigners);
router.route('/:id').get(getDesignerById);

module.exports = router;