const http = require('http');
const socketIo = require('socket.io');
const express = require('express');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const { CallTracker } = require('assert');
const app = express();
const server = http.createServer(app);
const io = socketIo(server);
const QRCode = require('qrcode');  
const nodemailer = require('nodemailer');
const validator = require('validator');


// Servir archivos estáticos desde /frontend
app.use(express.static(path.join(__dirname, '../frontend')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

//Ruta raíz 
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

//enviar QRs
  async function enviarCorreoConQR(destinatario, datosReserva) {
    const qrData = `Reserva para ${datosReserva.nombre} ${datosReserva.apellidos}\nAsientos: ${datosReserva.asientos.join(', ')}\nFecha: ${datosReserva.fecha}`;
    const qrImage = await QRCode.toDataURL(qrData);

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
      user: 'elspottickets@gmail.com',
      pass: 'vnyr stpw ctzv ypjg'
      }
    });

    const mailOptions = {
      from: 'elspottickets@gmail.com@gmail.com',
      to: destinatario,
      subject: 'Confirmación de tu reserva',
      html: `
        <h2>Gracias por tu reserva</h2>
        <p><strong>Nombre:</strong> ${datosReserva.nombre} ${datosReserva.apellidos}</p>
        <p><strong>Asientos:</strong> ${datosReserva.asientos.join(', ')}</p>
        <p><strong>Fecha:</strong> ${datosReserva.fecha}</p>
        <p>Presenta este código QR en la entrada:</p>
        <img id="qr-image" src="${qrImage}" alt="QR de la reserva" />
       `
    };
  console.log('QR generado:', qrImage);
  await transporter.sendMail(mailOptions);
  return qrImage;
  }

//guardar reservas
app.post('/api/reservas', async (req, res) => {
  const filePath = path.join(__dirname, '..', 'data', 'reservas.json');
  const { nombre, apellidos, correo, asientos } = req.body;

  try {
    if (
      !nombre?.trim() ||
      !apellidos?.trim() ||
      !correo?.trim() ||
      !Array.isArray(asientos) ||
      asientos.length === 0
    ) {
      return res.status(400).json({ message: 'Datos incompletos o inválidos.' });
    }
    const nuevaReserva = {
      nombre,
      apellidos,
      correo,
      asientos: Array.isArray(asientos) ? asientos : String(asientos).split(','),
      fecha: new Date().toISOString()
    };
    if (!validator.isEmail(correo)) {
      return res.status(400).json({ message: 'Correo electrónico inválido.' });
    }

nuevaReserva.nombre = validator.escape(nombre);
nuevaReserva.apellidos = validator.escape(apellidos);

    const reservas = fs.existsSync(filePath)
      ? JSON.parse(fs.readFileSync(filePath, 'utf-8'))
      : [];
    
      const reservasExistentes = fs.existsSync(filePath)
      ? JSON.parse(fs.readFileSync(filePath, 'utf-8'))
      : [];

    const asientosReservados = reservasExistentes.flatMap(r => r.asientos);
    const conflicto = nuevaReserva.asientos.some(asiento => asientosReservados.includes(asiento));

   if (conflicto) {
      return res.status(409).json({
    message: 'Uno o más asientos ya están reservados. Por favor selecciona otros.'
  });
}
    reservas.push(nuevaReserva);
    fs.writeFileSync(filePath, JSON.stringify(reservas, null, 2));

    const qrImage = await enviarCorreoConQR(correo, nuevaReserva);
    io.emit('actualizar-asientos', nuevaReserva.asientos);

    res.status(200).json({
      message: 'Reserva registrada correctamente.',
      qr: qrImage
    });

  } catch (error) {
    const contentType = response.headers.get('content-type');

if (contentType && contentType.includes('application/json')) {
  const result = await response.json();
  // continuar con lógica
} else {
  const texto = await response.text();
  console.error('Respuesta no JSON:', texto);
  alert('Error inesperado del servidor. Intenta más tarde.');
}
    console.error('Error al guardar reserva:', error);
    res.status(500).json({ message: 'Error al registrar la reserva.' });
  }
});

//asientos bloqueados
app.get('/api/asientos/reservados', ( req, res) => {
  try{
    const filePath = path.join(__dirname, '..', 'data', 'reservas.json');    
    const reservas = fs.existsSync(filePath)
    ? JSON.parse(fs.readFileSync(filePath, 'utf-8' ))
    : [] ;
    console.log('Reservas cargadas:', reservas);
    const asientosReservados = reservas.flatMap(r =>
    typeof r.asientos === 'string' ? r.asientos.split(',') : r.asientos
    );
    console.log('Asientos reservados:', asientosReservados);
    res.status(200).json({ asientos: asientosReservados });
 } catch (error){
  console.error('Error con la reserva', error);
  res.status(500).json({message: 'Error al cargar asientos reservados'});
 }
});

// Iniciar servidor
server.listen(3000, () => {
  console.log('Servidor escuchando en http://localhost:3000');
}); 
