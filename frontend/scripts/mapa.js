const asientosSeleccionados = new Set();

function actualizarResumenVisual() {
  const resumen = document.getElementById('resumen-asientos');
  const lista = Array.from(asientosSeleccionados);
  const boton = document.getElementById('boton-reservar')

  resumen.textContent = lista.length
    ? `Has seleccionado: ${lista.join(', ')}`
    : 'No has seleccionado ningún asiento';
    boton.disabled = lista.length === 0;

}
document.querySelectorAll('g.asiento').forEach(grupo => {
  grupo.addEventListener('click', () => {
    const id = grupo.id;

    if (grupo.classList.contains('ocupado')) return; // ya reservado

    if (asientosSeleccionados.has(id)) {
      asientosSeleccionados.delete(id);
      grupo.classList.remove('seleccionado');
      grupo.querySelector('ellipse').setAttribute('fill', '#ffffffff'); // libre
    } else {
      asientosSeleccionados.add(id);
      grupo.classList.add('seleccionado');
      grupo.querySelector('ellipse').setAttribute('fill', '#9c8bdcff'); // azul seleccionado
    }

    actualizarResumenVisual();
  });
});

 document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-reserva');
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const qrContainer = document.getElementById('qr-container');

    // Capturar los datos del formulario
    const nombre = form.nombre.value.trim();
    const apellidos = form.apellidos.value.trim();
    const correo = form.correo.value.trim();
    const asientos = Array.from(asientosSeleccionados); 

    // Validación básica CORREGIR MSJ NO APARECIENDO 
    if (!nombre || !apellidos || !correo || !asientos.length){
      alert('Por favor completa todos los campos y selecciona al menos un asiento.');
      return;
    }
    // Construir el objeto de reserva
    const reserva = { nombre, apellidos, correo, asientos };

    try {
      const response = await fetch('/api/reservas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(reserva)
      });

      const result = await response.json();
      //Descargar y mostrar QR
        if (result.qr && result.qr.startsWith('data:image')) {
          qrContainer.innerHTML = ` <img id="qr-image" src="${result.qr}" alt="Código QR de tu reserva">
         <button id="descargar-qr">Descargar QR</button> `;

           document.getElementById('descargar-qr').addEventListener('click', () => {
          const enlace = document.createElement('a');
          enlace.href = result.qr;
          enlace.download = 'codigo_qr_reserva.png';
          enlace.click();
          });
        } else {
          qrContainer.innerHTML = `<p>No se pudo generar el código QR.</p>`;
        }
      if (response.ok) {
        alert(result.message || 'Reserva registrada correctamente.');

     // Limpiar formulario y selección
        form.reset();
        asientosSeleccionados.clear();
        actualizarResumenVisual();
      } else {
        alert(result.message || 'Error al registrar la reserva.');
      }
    } catch (error) {
      console.error('Error al enviar la reserva:', error);
      alert('Hubo un problema al enviar tu reserva. Intenta nuevamente.');
    }
  });
});
