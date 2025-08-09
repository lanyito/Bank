// seguridad.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA4cctkVra0VUW-PNZ76WEKo47xHiMxOlk",
  authDomain: "calculadorabolita.firebaseapp.com",
  projectId: "calculadorabolita",
  storageBucket: "calculadorabolita.firebasestorage.app",
  messagingSenderId: "1047375482899",
  appId: "1:1047375482899:web:71c88f09745f2ac76defe6",
  measurementId: "G-4NY4K6N454"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export async function verificarEstadoUsuario(uid) {
  try {
    const userDoc = await getDoc(doc(db, "usuarios", uid));
    if (userDoc.exists()) {
      const data = userDoc.data();
      return data.activo === true;
    }
    return false;
  } catch (error) {
    console.error("Error verificando usuario:", error);
    return false;
  }
}

export function guardarUltimaPagina() {
  localStorage.setItem('ultimaPagina', window.location.pathname);
}

export function obtenerUltimaPagina() {
  return localStorage.getItem('ultimaPagina') || "login-success.html";
}

export function sesionValida() {
  const ahora = new Date();
  const hora = ahora.getHours();

  let inicioSesion = localStorage.getItem('inicioSesionTurno');
  if (!inicioSesion) {
    inicioSesion = ahora.getTime();
    localStorage.setItem('inicioSesionTurno', inicioSesion);
    return true;
  }

  const inicio = new Date(parseInt(inicioSesion));
  const diffMs = ahora - inicio;
  const doceHorasMs = 12 * 60 * 60 * 1000;
  const turnoInicio = inicio.getHours() < 18 ? 'dia' : 'noche';
  const turnoActual = hora < 18 ? 'dia' : 'noche';

  if (turnoInicio !== turnoActual) {
    return false;
  }

  return diffMs <= doceHorasMs;
}

export function mostrarExpiracion() {
  document.body.innerHTML = `
    <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100vh; text-align: center; font-family: sans-serif;">
      <h2 style="font-size: 1.75rem; color: red;">⏰ Tiempo de trabajo agotado</h2>
      <p style="margin-top: 0.5rem;">Por favor, inicie sesión nuevamente para continuar.</p>
    </div>
  `;
  setTimeout(() => {
    localStorage.removeItem('inicioSesionTurno');
    window.location.href = "index.html";
  }, 4000);
}

export function iniciarControlSesion() {
  guardarUltimaPagina();

  if (!navigator.onLine) {
    guardarUltimaPagina();
    window.location.href = "sin-conexion.html";
  }

  window.addEventListener("offline", () => {
    alert("📴 Se ha perdido la conexión. Se cerrará la aplicación.");
    guardarUltimaPagina();
    window.location.href = "sin-conexion.html";
  });

  onAuthStateChanged(auth, async user => {
    if (user) {
      if (!sesionValida()) {
        mostrarExpiracion();
        return;
      }

      const activo = await verificarEstadoUsuario(user.uid);
      if (!activo) {
        alert("Tu cuenta ha sido inhabilitada. Cerrando sesión.");
        await signOut(auth);
        localStorage.removeItem('inicioSesionTurno');
        window.location.href = "index.html";
        return;
      }
    } else {
      if (!navigator.onLine) {
        window.location.href = "sin-conexion.html";
      } else {
        window.location.href = "index.html";
      }
    }
  });
}
