console.log('bloqueo.js cargado');

async function cargarAsientosReservados() {
  try {
    const response = await fetch('/api/asientos/reservados');
    const data = await response.json();

    console.log('Asientos reservados al cargar:', data.asientos);

    data.asientos.forEach(id => {
      const grupo = document.getElementById(id);
      if (grupo) {
        grupo.classList.add('ocupado');
        const ellipse = grupo.querySelector('ellipse');
        if (ellipse) ellipse.setAttribute('fill', '#f44336');
        grupo.style.pointerEvents = 'none';
        console.log(`Asiento ${id} bloqueado al cargar`);
      }
    });
  } catch (error) {
    console.error('Error al cargar asientos reservados:', error);
  }
}

window.addEventListener('DOMContentLoaded', cargarAsientosReservados);

const socket = io();

socket.on('actualizar-asientos', (asientosReservados) => {
  
  asientosReservados.forEach(id => {
    const grupo = document.getElementById(id);
        console.log(`Buscando asiento con id: ${id}`, grupo);
    if (grupo) {
      grupo.classList.add('ocupado');
      const ellipse = grupo.querySelector('ellipse');
      if (ellipse) ellipse.setAttribute('fill', '#f44336');
      grupo.style.pointerEvents = 'none';
        console.log(`Asiento ${id} bloqueado visualmente`);
          }
  });
});

