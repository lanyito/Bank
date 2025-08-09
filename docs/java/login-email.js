// docs/java/login-email.js
import { auth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from './firebase-config.js';

const emailForm = document.getElementById('emailForm');
const emailInput = document.getElementById('email');
const passInput = document.getElementById('password');
const statusDiv = document.getElementById('status');

emailForm.addEventListener('submit', async e => {
  e.preventDefault();
  statusDiv.style.color = 'red';
  statusDiv.textContent = '';

  const email = emailInput.value.trim();
  const password = passInput.value;

  if (!email || !password) {
    statusDiv.textContent = 'Completa todos los campos.';
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    statusDiv.style.color = 'limegreen';
    statusDiv.textContent = 'Login exitoso. Redirigiendo...';
    setTimeout(() => window.location.href = 'login-success.html', 1200);
  } catch (error) {
    if (error.code === 'auth/user-not-found') {
      statusDiv.textContent = 'Usuario no registrado. Contacta al administrador.';
    } else {
      statusDiv.textContent = error.message;
    }
  }
});
