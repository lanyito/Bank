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

// ---------- SEGURIDAD ----------
async function verificarEstadoUsuario(uid) {
  try {
    const userDoc = await getDoc(doc(db, "usuarios", uid));
    return userDoc.exists() && userDoc.data().activo === true;
  } catch {
    return false;
  }
}

function verificarHorario() {
  const ahora = new Date();
  const horas = ahora.getHours();
  const minutos = ahora.getMinutes();
  const totalMinutos = horas * 60 + minutos;

  const horaCorte = 6 * 60; // 6:00 am
  if (totalMinutos < horaCorte) {
    document.body.innerHTML = `
      <div class="mensaje-bloqueo">
        <h2>⏰ Tiempo de trabajo agotado</h2>
        <p>Por favor, inicie sesión nuevamente para continuar.</p>
      </div>
    `;
    setTimeout(() => window.location.href = "index.html", 3000);
  }
}

if (!navigator.onLine) {
  alert("❌ Esta aplicación requiere conexión a internet para funcionar.");
  window.location.href = "sin-conexion.html";
}

window.addEventListener("offline", () => {
  alert("📴 Se ha perdido la conexión. Se cerrará la aplicación.");
  window.location.href = "sin-conexion.html";
});

onAuthStateChanged(auth, async user => {
  if (user) {
    verificarHorario();
    const activo = await verificarEstadoUsuario(user.uid);
    if (!activo) {
      alert("Tu cuenta ha sido inhabilitada. Cerrando sesión.");
      await signOut(auth);
      window.location.href = "sin-conexion.html";
    }
  } else {
    window.location.href = "index.html";
  }
});

// ---------- LÓGICA RESUMEN ----------
const tablaResumen = document.getElementById("tabla-resumen");
const totalPositivosEl = document.getElementById("totalPositivos");
const totalNegativosEl = document.getElementById("totalNegativos");
const gananciaFinalEl = document.getElementById("gananciaFinal");
const borrarTodoBtn = document.getElementById("borrarTodo");

const dias = ["Día 1", "Día 2", "Día 3", "Día 4", "Día 5", "Día 6", "Día 7"];

function cargarTabla() {
  tablaResumen.innerHTML = "";
  dias.forEach((dia, index) => {
    const datosGuardados = JSON.parse(localStorage.getItem("resumenSemana")) || {};
    const diaVal = datosGuardados[index]?.dia || "";
    const nocheVal = datosGuardados[index]?.noche || "";

    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${dia}</td>
      <td><input type="number" class="campo" data-index="${index}" data-turno="dia" value="${diaVal}"></td>
      <td><input type="number" class="campo" data-index="${index}" data-turno="noche" value="${nocheVal}"></td>
    `;
    tablaResumen.appendChild(fila);
  });
}

function guardarDatos() {
  const datos = {};
  document.querySelectorAll(".campo").forEach(input => {
    const index = input.dataset.index;
    const turno = input.dataset.turno;
    if (!datos[index]) datos[index] = {};
    datos[index][turno] = input.value;
  });
  localStorage.setItem("resumenSemana", JSON.stringify(datos));
  calcularTotales();
}

function calcularTotales() {
  let positivos = 0;
  let negativos = 0;

  document.querySelectorAll(".campo").forEach(input => {
    const val = parseFloat(input.value);
    if (!isNaN(val)) {
      if (val >= 0) positivos += val;
      else negativos += val;
    }
  });

  totalPositivosEl.textContent = positivos.toFixed(2);
  totalNegativosEl.textContent = negativos.toFixed(2);
  gananciaFinalEl.textContent = (positivos + negativos).toFixed(2);
}

borrarTodoBtn.addEventListener("click", () => {
  if (confirm("¿Seguro que quieres borrar todo el resumen semanal?")) {
    localStorage.removeItem("resumenSemana");
    cargarTabla();
    calcularTotales();
  }
});

document.addEventListener("input", e => {
  if (e.target.classList.contains("campo")) {
    guardarDatos();
  }
});

cargarTabla();
calcularTotales();
