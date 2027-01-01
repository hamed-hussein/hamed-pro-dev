/**
 * IndexNow key.
 *
 * Public by design: the protocol proves ownership by asking for
 * https://<host>/<key>.txt, which must contain exactly this key. The file is
 * committed at public/<key>.txt — do not rename one without the other.
 */
export const INDEXNOW_KEY = 'bf0a2c7c44115c059d33b2242092b982'
