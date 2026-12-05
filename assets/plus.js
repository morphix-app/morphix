// Бывшие платные вещи (узоры, декоративные шрифты, живые темы): с 5.12 всё бесплатно и открыто всем, без сервера и токена.
// Модуль оставлен ради совместимости вызовов; когда аккаунты вернутся (MORPHIX_ACCOUNTS=1), проверку подписки вернём сюда.
export const subsNow = async () => null;
export const isOpen = () => true;
export async function plusGuard() { return true; }
