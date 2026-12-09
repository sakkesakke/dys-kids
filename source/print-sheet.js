/* Printing stays on the device; solutions are deliberately outside the sheet. */
'use strict';
document.querySelectorAll('[data-print-sheet]').forEach(button => {
 button.addEventListener('click', () => window.print());
});
