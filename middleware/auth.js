const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment'); // Usa el nombre real del modelo

// 🔐 Middleware de autenticación general
const auth = async (req, res, next) => {
  const tokenHeader = req.header('Authorization');

  if (!tokenHeader) {
    return res.status(401).json({ msg: 'No autorizado: falta token' });
  }

  // Extraer token después de "Bearer "
  const token = tokenHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ msg: 'Token no proporcionado correctamente' });
  }

  try {
    // Verificar token con la clave secreta
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) {
      return res.status(400).json({ msg: 'Token no válido: falta ID de usuario' });
    }

    // Buscar usuario
    const user = await User.findByPk(decoded.userId);
    if (!user) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }

    // Guardar usuario en la request
    req.user = user;
    next();
  } catch (err) {
    console.error('Error al verificar token:', err);
    return res.status(400).json({ msg: 'Token no válido o expirado' });
  }
};

// 📚 Middleware para verificar que el usuario esté inscrito en un curso
const checkCourseEnrollment = async (req, res, next) => {
  const { courseId } = req.params;
  const user = req.user;

  try {
    // Verificar que el curso exista
    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({ msg: 'Curso no encontrado' });
    }

    // Si el usuario es profesor del curso, permitir acceso
    if (user.rol === 'profesor' && course.id_profesor === user.id) {
      return next();
    }

    // Si es alumno, verificar si está inscrito
    const inscripcion = await Enrollment.findOne({
      where: {
        id_curso: courseId,
        id_alumno: user.id, // ✅ este es el campo correcto en tu base
      },
    });

    if (!inscripcion) {
      return res.status(403).json({ msg: 'No estás inscrito en este curso' });
    }

    // Si pasó las verificaciones, continúa
    next();
  } catch (err) {
    console.error('Error al verificar inscripción:', err);
    res.status(500).json({ msg: 'Error del servidor al verificar inscripción' });
  }
};

module.exports = { auth, checkCourseEnrollment };
