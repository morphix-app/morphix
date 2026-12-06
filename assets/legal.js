// Страницы документов: только шапка и подвал (скрипт вынесен из HTML ради CSP без inline-скриптов).
import { initShell } from './shell.js';
initShell('legal', { lazy: true });
