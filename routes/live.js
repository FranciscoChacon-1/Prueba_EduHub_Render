const express = require('express');
const router = express.Router();
const { auth, checkCourseEnrollment } = require('../middleware/auth');
const { nanoid } = require('nanoid');
const Session = require('../models/Session');
const Course = require('../models/Course');
const { createPublisherToken, createViewerToken } = require('../services/stream');

// 1) Crear sesión en un curso (SOLO PROFESOR del curso)
router.post('/create/:courseId', auth, async (req, res) => {
  try {
    const { courseId } = req.params;

    console.log('🧠 Buscando curso con id:', courseId);
    console.log('🧠 BODY:', req.body);
    console.log('🧠 courseId recibido:', courseId);
    const course = await Course.findByPk(courseId);
    console.log('📦 Resultado del curso:', course);
    

    if (!course) return res.status(404).json({ msg: 'Curso no encontrado' });

    if (req.user.rol !== 'profesor' || course.id_profesor !== req.user.id) {
      return res.status(403).json({ msg: 'No autorizado para crear sesiones en este curso' });
    }

    // id_sala único (servirá de roomId en Stream)
    const roomId = `curso-${courseId}-${nanoid(10)}`;

    const nueva = await Session.create({
      id_curso: courseId,
      id_sala: roomId,
      hora_inicio: new Date(),
      estado: 'activa',
    });

    res.status(201).json({ msg: 'Sesión creada', session: nueva });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error al crear sesión', error: err.message });
  }
});

// 2) Listar sesiones ACTIVAS de un curso (profesor o alumno INSCRITO)
router.get('/active/:courseId', auth, checkCourseEnrollment, async (req, res) => {
  try {
    const { courseId } = req.params;
    const sesiones = await Session.findAll({
      where: { id_curso: courseId, estado: 'activa' },
      order: [['id', 'DESC']]
    });
    res.json({ msg: 'Sesiones activas', sesiones });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error al listar sesiones', error: err.message });
  }
});

// 3) Obtener token de Stream para una SESIÓN concreta (host/viewer)
router.post('/token', auth, async (req, res) => {
  try {
    const { courseId, sessionId, role } = req.body;

    console.log('🧠 BODY:', req.body);
    console.log('🧠 courseId recibido:', courseId);

    if (!courseId || !sessionId || !role) {
      return res.status(400).json({ msg: 'Faltan parámetros: courseId, sessionId, role' });
    }

    const course = await Course.findByPk(courseId);
    console.log('📦 Resultado del curso:', course ? course.dataValues : 'NO EXISTE');
    if (!course) {
      return res.status(404).json({ msg: 'Curso no encontrado' });
    }

    const session = await Session.findByPk(sessionId);
    if (!session || session.id_curso != courseId || session.estado !== 'activa') {
      return res.status(404).json({ msg: 'Sesión no disponible' });
    }

    // 🔐 Verificar permisos: profesor dueño o alumno inscrito
    if (req.user.rol === 'profesor') {
      if (course.id_profesor !== req.user.id) {
        return res.status(403).json({ msg: 'No eres profesor de este curso' });
      }
    } else {
      // verificar inscripción
      const Inscripcion = require('../models/Inscripcion');
      const inscripcion = await Inscripcion.findOne({
        where: { id_usuario: req.user.id, id_curso: courseId },
      });
      if (!inscripcion) {
        return res.status(403).json({ msg: 'No estás inscrito en este curso' });
      }
    }

    // ✅ Generar token de Stream
    let token;
    if (role === 'host') {
      token = await createPublisherToken(String(req.user.id));
    } else {
      token = await createViewerToken(String(req.user.id));
    }

    res.json({
      apiKey: process.env.STREAM_API_KEY,
      appId: process.env.STREAM_APP_ID || null,
      user: { id: String(req.user.id), name: req.user.nombre },
      roomId: session.id_sala,
      token,
      role
    });
  } catch (err) {
    console.error('❌ Error en /api/live/token:', err);
    res.status(500).json({ msg: 'Error al generar token', error: err.message });
  }
});


// 4) Finalizar sesión (SOLO PROFESOR que la creó)
router.post('/end/:sessionId', auth, async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await Session.findByPk(sessionId);
    if (!session) return res.status(404).json({ msg: 'Sesión no encontrada' });

    const course = await Course.findByPk(session.id_curso);
    if (!course) return res.status(404).json({ msg: 'Curso no encontrado' });

    if (req.user.rol !== 'profesor' || course.id_profesor !== req.user.id) {
      return res.status(403).json({ msg: 'No autorizado para finalizar esta sesión' });
    }

    session.estado = 'finalizada';
    session.hora_fin = new Date();
    await session.save();

    res.json({ msg: 'Sesión finalizada', session });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error al finalizar sesión', error: err.message });
  }
});

module.exports = router;
