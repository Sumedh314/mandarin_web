import { updateHskLevels } from "../practice/render-text/update-progress.js";

document.getElementById('account').textContent = localStorage.getItem('username');
updateHskLevels();