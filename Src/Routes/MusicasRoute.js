const express = require('express');
const router = express.Router();
const musicasController = require('../Controllers/MusicasController');

router.get('/', musicasController.getAll);
router.get('/buscar', musicasController.getByName);
router.get('/:id', musicasController.getById);
router.post('/', musicasController.create);
router.put('/:id', musicasController.update);
router.delete('/:id', musicasController.delete);

module.exports = router;