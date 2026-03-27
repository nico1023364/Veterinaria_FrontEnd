/**
 * ==============================================================
 *  SISTEMA VETERINARIO - MOCKUP FRONTEND CON LOGIN Y DASHBOARD
 * --------------------------------------------------------------
 *  Este archivo concentra toda la lógica solicitada en la actividad:
 *  - Validación y simulación de login
 *  - Protección de acceso al dashboard
 *  - Navegación dinámica tipo SPA básica
 *  - CRUD de Mascotas, Propietarios y Veterinarios
 *  - Renderizado de tablas usando <template>
 *  - Persistencia opcional con localStorage
 * ==============================================================
 */

(() => {
  'use strict';

  // --------------------------------------------------------------
  // CONFIGURACIÓN GENERAL
  // --------------------------------------------------------------
  const STORAGE_KEYS = {
    auth: 'vet_auth_session',
    lastView: 'vet_last_view',
    mascotas: 'vet_mascotas',
    propietarios: 'vet_propietarios',
    veterinarios: 'vet_veterinarios'
  };

  // Credenciales de prueba para la simulación de autenticación.
  const DEMO_CREDENTIALS = {
    username: 'admin',
    password: '12345'
  };

  // Descripciones que cambian cuando se navega entre vistas.
  const VIEW_META = {
    mascotas: {
      title: 'Gestión de Mascotas',
      description: 'Crea, consulta, edita y elimina mascotas.'
    },
    propietarios: {
      title: 'Gestión de Propietarios',
      description: 'Administra la información de los propietarios registrados en el sistema.'
    },
    veterinarios: {
      title: 'Gestión de Veterinarios',
      description: 'Organiza el equipo veterinarios.'
    }
  };

  // --------------------------------------------------------------
  // INICIALIZACIÓN PRINCIPAL
  // --------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    seedInitialData();

    const currentPage = document.body.dataset.page;

    if (currentPage === 'login') {
      initLoginPage();
    }

    if (currentPage === 'dashboard') {
      initDashboardPage();
    }
  });

  // --------------------------------------------------------------
  // PÁGINA DE LOGIN
  // --------------------------------------------------------------
  function initLoginPage() {
    // Si ya existe una sesión activa, el usuario no necesita volver a loguearse.
    if (isAuthenticated()) {
      window.location.href = 'dashboard.html';
      return;
    }

    const loginForm = document.getElementById('loginForm');
    const loginButton = document.getElementById('loginButton');

    if (!loginForm) return;

    loginForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value.trim();

      // Validación de campos vacíos, requerida por la actividad.
      if (!username || !password) {
        renderAlert('loginAlert', 'Debes completar el usuario y la contraseña.', 'danger');
        return;
      }

      // Simulación de autenticación básica con JavaScript.
      loginButton.disabled = true;
      loginButton.textContent = 'Validando...';

      setTimeout(() => {
        if (username === DEMO_CREDENTIALS.username && password === DEMO_CREDENTIALS.password) {
          saveStorage(STORAGE_KEYS.auth, {
            user: username,
            loggedAt: new Date().toISOString()
          });

          renderAlert('loginAlert', 'Acceso correcto. Redirigiendo al dashboard...', 'success');

          setTimeout(() => {
            window.location.href = 'dashboard.html';
          }, 700);
        } else {
          renderAlert('loginAlert', 'Credenciales incorrectas. Intenta nuevamente.', 'danger');
          loginButton.disabled = false;
          loginButton.textContent = 'Ingresar';
        }
      }, 500);
    });
  }

  // --------------------------------------------------------------
  // PÁGINA DE DASHBOARD
  // --------------------------------------------------------------
  function initDashboardPage() {
    // Protección de ruta: si no hay sesión, se devuelve al login.
    if (!isAuthenticated()) {
      window.location.href = 'index.html';
      return;
    }

    bindNavigation();
    bindLogout();

    // Se carga la última vista usada o, por defecto, Mascotas.
    const initialView = readStorage(STORAGE_KEYS.lastView, 'mascotas');
    loadView(initialView);
  }

  function bindNavigation() {
    const nav = document.getElementById('dashboardNav');
    if (!nav) return;

    nav.addEventListener('click', (event) => {
      const button = event.target.closest('[data-view]');
      if (!button) return;

      const targetView = button.dataset.view;
      loadView(targetView);
    });
  }

  function bindLogout() {
    const logoutButton = document.getElementById('logoutButton');
    if (!logoutButton) return;

    logoutButton.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEYS.auth);
      window.location.href = 'index.html';
    });
  }

  // --------------------------------------------------------------
  // CARGA DINÁMICA DE VISTAS
  // --------------------------------------------------------------
  function loadView(viewName) {
    const dynamicContent = document.getElementById('dynamicContent');
    if (!dynamicContent) return;

    // Se actualiza la vista activa en el menú lateral.
    updateActiveNav(viewName);
    updateViewHeader(viewName);
    saveStorage(STORAGE_KEYS.lastView, viewName);

    dynamicContent.innerHTML = '';

    const template = document.getElementById(`view-${viewName}-template`);
    if (!template) return;

    // Se clona el contenido del template para renderizar la vista actual.
    const clone = template.content.cloneNode(true);
    dynamicContent.appendChild(clone);

    // Cada vista inicializa sus eventos y renderizados de forma independiente.
    if (viewName === 'mascotas') {
      initMascotasView();
    }

    if (viewName === 'propietarios') {
      initPropietariosView();
    }

    if (viewName === 'veterinarios') {
      initVeterinariosView();
    }
  }

  function updateActiveNav(viewName) {
    document.querySelectorAll('#dashboardNav [data-view]').forEach((button) => {
      button.classList.toggle('active', button.dataset.view === viewName);
    });
  }

  function updateViewHeader(viewName) {
    const title = document.getElementById('viewTitle');
    const description = document.getElementById('viewDescription');
    const meta = VIEW_META[viewName];

    if (title && meta) title.textContent = meta.title;
    if (description && meta) description.textContent = meta.description;
  }

  // --------------------------------------------------------------
  // CRUD DE MASCOTAS
  // --------------------------------------------------------------
  function initMascotasView() {
    const form = document.getElementById('mascotasForm');
    const cancelButton = document.getElementById('cancelMascotaEdit');
    const tableBody = document.getElementById('mascotasTableBody');

    renderMascotasTable();
    populatePropietariosDatalist();

    form.addEventListener('submit', handleMascotaSubmit);

    cancelButton.addEventListener('click', () => resetMascotasForm());

    tableBody.addEventListener('click', (event) => {
      const editButton = event.target.closest('.editar-mascota');
      const deleteButton = event.target.closest('.eliminar-mascota');

      if (editButton) {
        editMascota(editButton.dataset.id);
      }

      if (deleteButton) {
        deleteMascota(deleteButton.dataset.id);
      }
    });
  }

  function handleMascotaSubmit(event) {
    event.preventDefault();

    const id = document.getElementById('mascotaId').value;
    const nombre = document.getElementById('mascotaNombre').value.trim();
    const edad = document.getElementById('mascotaEdad').value.trim();
    const tipo = document.getElementById('mascotaTipo').value.trim();
    const propietario = document.getElementById('mascotaPropietario').value.trim();

    if (!nombre || !edad || !tipo || !propietario) {
      renderAlert('dashboardAlert', 'Todos los campos de mascota son obligatorios.', 'danger');
      return;
    }

    if (Number(edad) < 0) {
      renderAlert('dashboardAlert', 'La edad de la mascota no puede ser negativa.', 'danger');
      return;
    }

    const mascotas = getMascotas();

    if (id) {
      const index = mascotas.findIndex((mascota) => mascota.id === id);
      if (index !== -1) {
        mascotas[index] = { id, nombre, edad, tipo, propietario };
        renderAlert('dashboardAlert', 'Mascota editada correctamente.', 'success');
      }
    } else {
      mascotas.push({
        id: generateId(),
        nombre,
        edad,
        tipo,
        propietario
      });
      renderAlert('dashboardAlert', 'Mascota creada correctamente.', 'success');
    }

    saveStorage(STORAGE_KEYS.mascotas, mascotas);
    resetMascotasForm();
    renderMascotasTable();
  }

  function renderMascotasTable() {
    const mascotas = getMascotas();
    const tableBody = document.getElementById('mascotasTableBody');
    const counter = document.getElementById('mascotasCounter');
    const rowTemplate = document.getElementById('row-mascota-template');

    if (!tableBody || !rowTemplate) return;

    tableBody.innerHTML = '';
    counter.textContent = `${mascotas.length} registro(s)`;

    if (mascotas.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="5">
            <div class="empty-state">No hay mascotas registradas todavía.</div>
          </td>
        </tr>
      `;
      return;
    }

    mascotas.forEach((mascota) => {
      const clone = rowTemplate.content.cloneNode(true);
      const row = clone.querySelector('tr');

      row.querySelector('.mascota-nombre').textContent = mascota.nombre;
      row.querySelector('.mascota-edad').textContent = mascota.edad;
      row.querySelector('.mascota-tipo').textContent = mascota.tipo;
      row.querySelector('.mascota-propietario').textContent = mascota.propietario;
      row.querySelector('.editar-mascota').dataset.id = mascota.id;
      row.querySelector('.eliminar-mascota').dataset.id = mascota.id;

      tableBody.appendChild(clone);
    });
  }

  function editMascota(id) {
    const mascota = getMascotas().find((item) => item.id === id);
    if (!mascota) return;

    document.getElementById('mascotaId').value = mascota.id;
    document.getElementById('mascotaNombre').value = mascota.nombre;
    document.getElementById('mascotaEdad').value = mascota.edad;
    document.getElementById('mascotaTipo').value = mascota.tipo;
    document.getElementById('mascotaPropietario').value = mascota.propietario;
    document.getElementById('mascotasSubmitButton').textContent = 'Actualizar mascota';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteMascota(id) {
    if (!window.confirm('¿Deseas eliminar esta mascota?')) return;

    const mascotas = getMascotas().filter((item) => item.id !== id);
    saveStorage(STORAGE_KEYS.mascotas, mascotas);

    renderMascotasTable();
    resetMascotasForm();
    renderAlert('dashboardAlert', 'Mascota eliminada correctamente.', 'success');
  }

  function resetMascotasForm() {
    const form = document.getElementById('mascotasForm');
    if (!form) return;

    form.reset();
    document.getElementById('mascotaId').value = '';
    document.getElementById('mascotasSubmitButton').textContent = 'Guardar mascota';
  }

  function populatePropietariosDatalist() {
    const datalist = document.getElementById('propietariosSugeridos');
    if (!datalist) return;

    const propietarios = getPropietarios();
    datalist.innerHTML = '';

    propietarios.forEach((propietario) => {
      const option = document.createElement('option');
      option.value = propietario.nombre;
      datalist.appendChild(option);
    });
  }

  // --------------------------------------------------------------
  // CRUD DE PROPIETARIOS
  // --------------------------------------------------------------
  function initPropietariosView() {
    const form = document.getElementById('propietariosForm');
    const cancelButton = document.getElementById('cancelPropietarioEdit');
    const tableBody = document.getElementById('propietariosTableBody');

    renderPropietariosTable();

    form.addEventListener('submit', handlePropietarioSubmit);

    cancelButton.addEventListener('click', () => resetPropietariosForm());

    tableBody.addEventListener('click', (event) => {
      const editButton = event.target.closest('.editar-propietario');
      const deleteButton = event.target.closest('.eliminar-propietario');

      if (editButton) {
        editPropietario(editButton.dataset.id);
      }

      if (deleteButton) {
        deletePropietario(deleteButton.dataset.id);
      }
    });
  }

  function handlePropietarioSubmit(event) {
    event.preventDefault();

    const id = document.getElementById('propietarioId').value;
    const nombre = document.getElementById('propietarioNombre').value.trim();
    const telefono = document.getElementById('propietarioTelefono').value.trim();
    const direccion = document.getElementById('propietarioDireccion').value.trim();

    if (!nombre || !telefono || !direccion) {
      renderAlert('dashboardAlert', 'Todos los campos de propietario son obligatorios.', 'danger');
      return;
    }

    const propietarios = getPropietarios();

    if (id) {
      const index = propietarios.findIndex((propietario) => propietario.id === id);
      if (index !== -1) {
        propietarios[index] = { id, nombre, telefono, direccion };
        renderAlert('dashboardAlert', 'Propietario editado correctamente.', 'success');
      }
    } else {
      propietarios.push({
        id: generateId(),
        nombre,
        telefono,
        direccion
      });
      renderAlert('dashboardAlert', 'Propietario creado correctamente.', 'success');
    }

    saveStorage(STORAGE_KEYS.propietarios, propietarios);
    resetPropietariosForm();
    renderPropietariosTable();
  }

  function renderPropietariosTable() {
    const propietarios = getPropietarios();
    const tableBody = document.getElementById('propietariosTableBody');
    const counter = document.getElementById('propietariosCounter');
    const rowTemplate = document.getElementById('row-propietario-template');

    if (!tableBody || !rowTemplate) return;

    tableBody.innerHTML = '';
    counter.textContent = `${propietarios.length} registro(s)`;

    if (propietarios.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="4">
            <div class="empty-state">No hay propietarios registrados todavía.</div>
          </td>
        </tr>
      `;
      return;
    }

    propietarios.forEach((propietario) => {
      const clone = rowTemplate.content.cloneNode(true);
      const row = clone.querySelector('tr');

      row.querySelector('.propietario-nombre').textContent = propietario.nombre;
      row.querySelector('.propietario-telefono').textContent = propietario.telefono;
      row.querySelector('.propietario-direccion').textContent = propietario.direccion;
      row.querySelector('.editar-propietario').dataset.id = propietario.id;
      row.querySelector('.eliminar-propietario').dataset.id = propietario.id;

      tableBody.appendChild(clone);
    });
  }

  function editPropietario(id) {
    const propietario = getPropietarios().find((item) => item.id === id);
    if (!propietario) return;

    document.getElementById('propietarioId').value = propietario.id;
    document.getElementById('propietarioNombre').value = propietario.nombre;
    document.getElementById('propietarioTelefono').value = propietario.telefono;
    document.getElementById('propietarioDireccion').value = propietario.direccion;
    document.getElementById('propietariosSubmitButton').textContent = 'Actualizar propietario';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deletePropietario(id) {
    if (!window.confirm('¿Deseas eliminar este propietario?')) return;

    const propietarios = getPropietarios().filter((item) => item.id !== id);
    saveStorage(STORAGE_KEYS.propietarios, propietarios);

    // También actualizamos la lista sugerida de propietarios en mascotas.
    renderPropietariosTable();
    resetPropietariosForm();
    renderAlert('dashboardAlert', 'Propietario eliminado correctamente.', 'success');
  }

  function resetPropietariosForm() {
    const form = document.getElementById('propietariosForm');
    if (!form) return;

    form.reset();
    document.getElementById('propietarioId').value = '';
    document.getElementById('propietariosSubmitButton').textContent = 'Guardar propietario';
  }

  // --------------------------------------------------------------
  // CRUD DE VETERINARIOS
  // --------------------------------------------------------------
  function initVeterinariosView() {
    const form = document.getElementById('veterinariosForm');
    const cancelButton = document.getElementById('cancelVeterinarioEdit');
    const tableBody = document.getElementById('veterinariosTableBody');

    renderVeterinariosTable();

    form.addEventListener('submit', handleVeterinarioSubmit);

    cancelButton.addEventListener('click', () => resetVeterinariosForm());

    tableBody.addEventListener('click', (event) => {
      const editButton = event.target.closest('.editar-veterinario');
      const deleteButton = event.target.closest('.eliminar-veterinario');

      if (editButton) {
        editVeterinario(editButton.dataset.id);
      }

      if (deleteButton) {
        deleteVeterinario(deleteButton.dataset.id);
      }
    });
  }

  function handleVeterinarioSubmit(event) {
    event.preventDefault();

    const id = document.getElementById('veterinarioId').value;
    const nombre = document.getElementById('veterinarioNombre').value.trim();
    const especialidad = document.getElementById('veterinarioEspecialidad').value.trim();
    const contacto = document.getElementById('veterinarioContacto').value.trim();

    if (!nombre || !especialidad || !contacto) {
      renderAlert('dashboardAlert', 'Todos los campos de veterinario son obligatorios.', 'danger');
      return;
    }

    const veterinarios = getVeterinarios();

    if (id) {
      const index = veterinarios.findIndex((veterinario) => veterinario.id === id);
      if (index !== -1) {
        veterinarios[index] = { id, nombre, especialidad, contacto };
        renderAlert('dashboardAlert', 'Veterinario editado correctamente.', 'success');
      }
    } else {
      veterinarios.push({
        id: generateId(),
        nombre,
        especialidad,
        contacto
      });
      renderAlert('dashboardAlert', 'Veterinario creado correctamente.', 'success');
    }

    saveStorage(STORAGE_KEYS.veterinarios, veterinarios);
    resetVeterinariosForm();
    renderVeterinariosTable();
  }

  function renderVeterinariosTable() {
    const veterinarios = getVeterinarios();
    const tableBody = document.getElementById('veterinariosTableBody');
    const counter = document.getElementById('veterinariosCounter');
    const rowTemplate = document.getElementById('row-veterinario-template');

    if (!tableBody || !rowTemplate) return;

    tableBody.innerHTML = '';
    counter.textContent = `${veterinarios.length} registro(s)`;

    if (veterinarios.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="4">
            <div class="empty-state">No hay veterinarios registrados todavía.</div>
          </td>
        </tr>
      `;
      return;
    }

    veterinarios.forEach((veterinario) => {
      const clone = rowTemplate.content.cloneNode(true);
      const row = clone.querySelector('tr');

      row.querySelector('.veterinario-nombre').textContent = veterinario.nombre;
      row.querySelector('.veterinario-especialidad').textContent = veterinario.especialidad;
      row.querySelector('.veterinario-contacto').textContent = veterinario.contacto;
      row.querySelector('.editar-veterinario').dataset.id = veterinario.id;
      row.querySelector('.eliminar-veterinario').dataset.id = veterinario.id;

      tableBody.appendChild(clone);
    });
  }

  function editVeterinario(id) {
    const veterinario = getVeterinarios().find((item) => item.id === id);
    if (!veterinario) return;

    document.getElementById('veterinarioId').value = veterinario.id;
    document.getElementById('veterinarioNombre').value = veterinario.nombre;
    document.getElementById('veterinarioEspecialidad').value = veterinario.especialidad;
    document.getElementById('veterinarioContacto').value = veterinario.contacto;
    document.getElementById('veterinariosSubmitButton').textContent = 'Actualizar veterinario';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteVeterinario(id) {
    if (!window.confirm('¿Deseas eliminar este veterinario?')) return;

    const veterinarios = getVeterinarios().filter((item) => item.id !== id);
    saveStorage(STORAGE_KEYS.veterinarios, veterinarios);

    renderVeterinariosTable();
    resetVeterinariosForm();
    renderAlert('dashboardAlert', 'Veterinario eliminado correctamente.', 'success');
  }

  function resetVeterinariosForm() {
    const form = document.getElementById('veterinariosForm');
    if (!form) return;

    form.reset();
    document.getElementById('veterinarioId').value = '';
    document.getElementById('veterinariosSubmitButton').textContent = 'Guardar veterinario';
  }

  // --------------------------------------------------------------
  // DATOS Y STORAGE
  // --------------------------------------------------------------
  function seedInitialData() {
    // Se cargan datos iniciales una sola vez para que el sistema no aparezca vacío.
    if (!localStorage.getItem(STORAGE_KEYS.propietarios)) {
      saveStorage(STORAGE_KEYS.propietarios, [
        {
          id: generateId(),
          nombre: 'Laura Pérez',
          telefono: '3001234567',
          direccion: 'Calle 10 #20-30'
        },
        {
          id: generateId(),
          nombre: 'Andrés Gómez',
          telefono: '3115554422',
          direccion: 'Carrera 15 #45-60'
        }
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.mascotas)) {
      saveStorage(STORAGE_KEYS.mascotas, [
        {
          id: generateId(),
          nombre: 'Rocky',
          edad: '4',
          tipo: 'Perro',
          propietario: 'Laura Pérez'
        },
        {
          id: generateId(),
          nombre: 'Mishi',
          edad: '2',
          tipo: 'Gato',
          propietario: 'Andrés Gómez'
        }
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.veterinarios)) {
      saveStorage(STORAGE_KEYS.veterinarios, [
        {
          id: generateId(),
          nombre: 'Dra. Paula Ruiz',
          especialidad: 'Medicina general',
          contacto: '3204567812'
        },
        {
          id: generateId(),
          nombre: 'Dr. Sergio León',
          especialidad: 'Cirugía veterinaria',
          contacto: '3159988776'
        }
      ]);
    }
  }

  function getMascotas() {
    return readStorage(STORAGE_KEYS.mascotas, []);
  }

  function getPropietarios() {
    return readStorage(STORAGE_KEYS.propietarios, []);
  }

  function getVeterinarios() {
    return readStorage(STORAGE_KEYS.veterinarios, []);
  }

  function isAuthenticated() {
    return Boolean(readStorage(STORAGE_KEYS.auth, null));
  }

  function saveStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function readStorage(key, fallback) {
    try {
      const rawValue = localStorage.getItem(key);
      return rawValue ? JSON.parse(rawValue) : fallback;
    } catch (error) {
      console.error('Error leyendo localStorage:', error);
      return fallback;
    }
  }

  // --------------------------------------------------------------
  // UTILIDADES GENERALES
  // --------------------------------------------------------------
  function generateId() {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function renderAlert(containerId, message, type = 'success') {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="alert alert-${type} alert-dismissible fade show" role="alert">
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button>
      </div>
    `;

    setTimeout(() => {
      container.innerHTML = '';
    }, 3500);
  }
})();
