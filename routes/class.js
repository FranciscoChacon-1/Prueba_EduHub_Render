const express = require('express');
const router = express.Router();
const { auth, checkCourseEnrollment } = require('../middleware/auth');
const Class = require('../models/Class');
const Course = require('../models/Course');

// Crear una clase (sesión) en un curso
router.post('/create/:courseId', auth, async (req, res) => {
  const { courseId } = req.params;
  const { hora_inicio, hora_fin, id_sala } = req.body;

  try {
    const course = await Course.findByPk(courseId);
    if (!course) return res.status(404).json({ msg: 'Curso no encontrado' });

    if (course.id_profesor !== req.user.id) {
      return res.status(403).json({ msg: 'No tienes permiso para crear clases en este curso' });
    }

    const nuevaSesion = await Class.create({
      id_curso: courseId,
      id_sala,
      hora_inicio,
      hora_fin,
      estado: 'activa'
    });

    res.status(201).json({ msg: 'Sesión creada correctamente', sesion: nuevaSesion });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error al crear sesión', error: err.message });
  }
});

// Ver sesión (solo inscritos o profesor)
router.get('/:courseId/:sessionId', auth, checkCourseEnrollment, async (req, res) => {
  const { courseId, sessionId } = req.params;

  try {
    const sesion = await Class.findOne({
      where: {
        id: sessionId,
        id_curso: courseId
      }
    });

    if (!sesion) return res.status(404).json({ msg: 'Sesión no encontrada' });

    res.json({ sesion });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error al obtener sesión', error: err.message });
  }
});

module.exports = router;
