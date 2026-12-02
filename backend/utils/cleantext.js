// Quita las etiquetas HTML de todos los textos que llegan en el body (RQNF111, RQNF172, IS18)
// Las contraseñas no se tocan porque pueden llevar < o >
const SKIP_KEYS = ['password', 'confirmPassword', 'currentPassword', 'newPassword'];

function stripTags(text) {
    return text.replace(/<[^>]*>/g, '');
}

function cleanValue(value, key) {
    if (SKIP_KEYS.includes(key)) return value;
    if (typeof value === 'string') return stripTags(value);
    if (Array.isArray(value)) return value.map(item => cleanValue(item, key));
    if (value && typeof value === 'object') {
        for (const k of Object.keys(value)) {
            value[k] = cleanValue(value[k], k);
        }
    }
    return value;
}

function stripTagsFromBody(req, res, next) {
    if (req.body && typeof req.body === 'object') {
        cleanValue(req.body, '');
    }
    next();
}

module.exports = { stripTags, stripTagsFromBody };