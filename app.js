const express = require('express');
const mysql = require('mysql2');
const path = require('path');

const app = express();

// Middleware para leer JSON y datos de formularios
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Configuración de vistas
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Conexión a MySQL
const db = mysql.createConnection({
  host: '127.0.0.1',
  user: 'root',
  password: '123456',
  database: 'node_crud',
  port: 3306
});

db.connect(err => {
  if (err) {
    console.error("Error conectando a MySQL:", err);
    process.exit(1);
  } else {
    console.log("Conectado a MySQL");
  }
});

// ------------------ RUTAS ------------------

// Página principal (login)
app.get("/", (req, res) => {
    res.render("index");
});

// Página de home (panel de usuarios)
app.get('/home', (req, res) => {
  res.render('home'); 
});

// Login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.json({ success: false, message: "Correo y contraseña requeridos" });

  const sql = "SELECT * FROM login_users WHERE email = ? AND password = ?";
  db.query(sql, [email, password], (err, rows) => {
    if (err) return res.json({ success: false, message: "Error en servidor" });

    if (rows.length === 1) {
      return res.json({ success: true });
    } else {
      return res.json({ success: false, message: "Correo o contraseña incorrectos" });
    }
  });
});

// Registrar usuario
app.post('/api/register', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.json({ success: false, message: "Correo y contraseña requeridos" });

  const checkSql = "SELECT id FROM login_users WHERE email = ?";
  db.query(checkSql, [email], (err, rows) => {
    if (err) return res.json({ success: false, message: "Error en servidor" });

    if (rows.length > 0)
      return res.json({ success: false, message: "Ese correo ya está registrado" });

    const insertSql = "INSERT INTO login_users (email, password) VALUES (?, ?)";
    db.query(insertSql, [email, password], err2 => {
      if (err2) return res.json({ success: false, message: "Error al registrar usuario" });

      res.json({ success: true, message: "Usuario registrado correctamente" });
    });
  });
});

// ------------------ CRUD USUARIOS ------------------

// Obtener todos los usuarios
app.get('/api/users', (req, res) => {
  const sql = "SELECT id, name, email, age FROM users ORDER BY id";
  db.query(sql, (err, results) => {
    if (err) return res.json({ success: false, message: "Error al obtener usuarios" });

    res.json({ success: true, users: results });
  });
});

// Crear usuario
app.post('/api/users', (req, res) => {
  const { name, email, age } = req.body;

  if (!name || !email)
    return res.json({ success: false, message: "Nombre y correo son requeridos" });

  const checkSql = "SELECT id FROM users WHERE email = ?";
  db.query(checkSql, [email], (err, rows) => {
    if (err) return res.json({ success: false, message: "Error en BD" });

    if (rows.length > 0)
      return res.json({ success: false, message: "El correo ya existe" });

    const insertSql = "INSERT INTO users (name, email, age) VALUES (?, ?, ?)";
    db.query(insertSql, [name, email, age || null], err2 => {
      if (err2) return res.json({ success: false, message: "Error al crear usuario" });

      res.json({ success: true, message: "Usuario creado" });
    });
  });
});

// Actualizar usuario
app.put('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, age } = req.body;

  const checkSql = "SELECT id FROM users WHERE email = ? AND id <> ?";
  db.query(checkSql, [email, id], (err, rows) => {
    if (err) return res.json({ success: false, message: "Error en BD" });

    if (rows.length > 0)
      return res.json({ success: false, message: "Correo usado por otro usuario" });

    const updateSql = "UPDATE users SET name=?, email=?, age=? WHERE id=?";
    db.query(updateSql, [name, email, age || null, id], err2 => {
      if (err2) return res.json({ success: false, message: "Error al actualizar" });

      res.json({ success: true, message: "Usuario actualizado" });
    });
  });
});

// Eliminar usuario
app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const { password } = req.body;

  if (!password)
    return res.json({ success: false, message: "Contraseña requerida" });

  // Validación de administrador (puedes cambiar la contraseña)
  if (password !== "1234")
    return res.json({ success: false, message: "Contraseña incorrecta" });

  const sql = "DELETE FROM users WHERE id = ?";
  db.query(sql, [id], err => {
    if (err) return res.json({ success: false, message: "Error al eliminar" });

    res.json({ success: true });
  });
});

// ------------------ SERVIDOR ------------------
app.listen(3000, () => {
  console.log("Servidor en http://localhost:3000");
});
