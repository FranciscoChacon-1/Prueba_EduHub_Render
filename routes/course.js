const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Course = require('../models/Course');
const Inscripcion = require('../models/Inscripcion'); // ✅ usa tu modelo real

// 🧩 Crear un curso (solo profesor)
router.post('/create', auth, async (req, res) => {
  try {
    if (req.user.rol !== 'profesor') {
      return res.status(403).json({ msg: 'Solo los profesores pueden crear cursos' });
    }

    const { titulo, descripcion } = req.body;
    const nuevoCurso = await Course.create({
      titulo,
      descripcion,
      id_profesor: req.user.id,
      fecha_creacion: new Date(),
      fecha_actualizacion: new Date()
    });

    res.status(201).json({ msg: 'Curso creado correctamente', curso: nuevoCurso });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error al crear curso', error: err.message });
  }
});

// 🧩 Listar todos los cursos
router.get('/list', auth, async (req, res) => {
  try {
    const cursos = await Course.findAll();
    res.json({ msg: 'Cursos obtenidos correctamente', cursos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error al obtener cursos', error: err.message });
  }
});

// 🔹 Obtener cursos de un profesor específico
router.get('/teacher/:id', auth, async (req, res) => {
  try {
    const teacherId = req.params.id;

    // Validar que el usuario logueado sea el mismo profesor
    if (req.user.rol !== 'profesor' || req.user.id != teacherId) {
      return res.status(403).json({ msg: 'No autorizado para ver estos cursos' });
    }

    // Buscar cursos creados por ese profesor
    const cursos = await Course.findAll({
      where: { id_profesor: teacherId }
    });

    res.json({ msg: 'Cursos del profesor obtenidos correctamente', cursos });
  } catch (err) {
    console.error('Error al obtener cursos del profesor:', err);
    res.status(500).json({ msg: 'Error del servidor', error: err.message });
  }
});

// 🟦 Nueva ruta: Inscribirse en un curso (solo alumnos)
router.post('/enroll/:courseId', auth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    // Verificar si el curso existe
    const curso = await Course.findByPk(courseId);
    if (!curso) {
      return res.status(404).json({ msg: 'Curso no encontrado' });
    }

    // Verificar si ya está inscrito
    const existe = await Inscripcion.findOne({
      where: { id_usuario: userId, id_curso: courseId },
    });

    if (existe) {
      return res.status(400).json({ msg: 'Ya estás inscrito en este curso' });
    }

    // Crear nueva inscripción
    const inscripcion = await Inscripcion.create({
      id_usuario: userId,
      id_curso: courseId,
      fecha_inscripcion: new Date(),
    });

    res.status(201).json({
      msg: 'Inscripción exitosa',
      inscripcion,
    });
  } catch (err) {
    console.error('Error al inscribirse:', err);
    res.status(500).json({
      msg: 'Error al inscribirse o ya estás inscrito.',
      error: err.message,
    });
  }
});

// exportación
module.exports = router;
