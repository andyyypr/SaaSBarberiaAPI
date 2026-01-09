const db = require("../database/db.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Clave secreta para JWT (en producción usar .env)
const JWT_SECRET = process.env.JWT_SECRET;

class LoginController {
  constructor() {}

  // Registro de usuario
  async registerUser(req, res) {
    try {
      const { name, email, password } = req.body;

      // 1. Validaciones básicas
      if (!name || !email || !password) {
        return res.status(400).json({
          message: "Todos los campos son obligatorios",
        });
      }

      // 2. Verificar si el email ya existe
      const [existingUser] = await db
        .promise()
        .execute("SELECT id FROM users WHERE email = ?", [email]);

      if (existingUser.length > 0) {
        return res.status(409).json({
          message: "El email ya está registrado",
        });
      }

      // 3. Hashear contraseña
      const passwordHash = await bcrypt.hash(password, 10);

      // 4. Insertar usuario (role fijo)
      const [result] = await db
        .promise()
        .execute(
          "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'professional')",
          [name, email, passwordHash]
        );

      // 5. Respuesta correcta
      return res.status(201).json({
        message: "Usuario creado correctamente",
        userId: result.insertId,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Error interno del servidor" });
    }
  }

  //Loguear el usuario
  async loginUser(req, res) {
    try {
      const { email, password } = req.body;

      // 1️⃣ Validar campos
      if (!email || !password) {
        return res.status(400).json({
          message: "Email y contraseña son obligatorios",
        });
      }

      // 2️⃣ Buscar usuario
      const [rows] = await db
        .promise()
        .execute("SELECT * FROM users WHERE email = ?", [email]);

      if (rows.length === 0) {
        return res.status(401).json({ message: "Usuario no encontrado" });
      }

      const user = rows[0];

      // 3️⃣ Comparar password
      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({ message: "Contraseña incorrecta" });
      }

      // 4️⃣ Generar JWT
      const token = jwt.sign(
        { id: user.id, role: user.role, name: user.name },
        JWT_SECRET,
        { expiresIn: "8h" } // expira en 8 horas
      );

      // 5️⃣ Devolver respuesta
      return res.status(200).json({
        message: "Login exitoso",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Error interno del servidor" });
    }
  }
}

module.exports = new LoginController();
