require('dotenv').config(); // Cargar variables del archivo .env

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Modelo de usuario

// 🔹 LOGIN
router.post('/login', async (req, res) => {
  console.log('Datos recibidos:', req.body);
  let { email, password } = req.body;

  try {
    // Validar que los datos existan
    if (!email || !password) {
      return res.status(400).json({ msg: 'Faltan credenciales' });
    }

    // Convertir el correo a minúsculas
    email = email.toLowerCase();

    // Buscar usuario en la base
    const user = await User.findOne({ where: { correo: email } });

    console.log('Usuario encontrado:', user ? user.dataValues : 'No existe');

    if (!user) {
      return res.status(400).json({ msg: 'Usuario no encontrado' });
    }

    // Comparar contraseñas directamente (sin cifrar)
    if (password !== user.contrasena_cifrada) {
      return res.status(400).json({ msg: 'Contraseña incorrecta' });
    }

    // Crear token con rol incluido
    const token = jwt.sign(
      { userId: user.id, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Enviar datos al frontend
    return res.json({
      msg: 'Inicio de sesión exitoso',
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        correo: user.correo,
        rol: user.rol
      }
    });
  } catch (err) {
    console.error('Error en /login:', err);
    return res.status(500).json({ msg: 'Error en el servidor' });
  }
});



// 🔹 REGISTRO
router.post('/register', async (req, res) => {
  const { nombre, correo, contrasena, rol } = req.body;

  try {
    // Validar campos vacíos
    if (!nombre || !correo || !contrasena || !rol) {
      return res.status(400).json({ msg: 'Faltan datos obligatorios' });
    }

    // Verificar duplicado
    const userExists = await User.findOne({ where: { correo } });
    if (userExists) {
      return res.status(400).json({ msg: 'El correo ya está registrado' });
    }

    // Crear nuevo usuario
    const newUser = await User.create({
      nombre,
      correo: correo.toLowerCase(),
      contrasena_cifrada: contrasena,
      rol,
      fecha_creacion: new Date(),
      fecha_actualizacion: new Date(),
    });

    res.status(201).json({
      msg: 'Usuario registrado correctamente',
      user: {
        id: newUser.id,
        nombre: newUser.nombre,
        correo: newUser.correo,
        rol: newUser.rol
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error al registrar usuario' });
  }
});

module.exports = router;
