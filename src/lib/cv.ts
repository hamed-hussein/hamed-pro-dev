/**
 * The CV that "Download CV" hands over.
 *
 * A real PDF file served from /public — the browser downloads the actual
 * document instead of the previous behaviour, where the hero link opened the
 * /cv page and nothing was downloaded at all. Update the file in
 * public/cv/ (keep the name) and every download button follows.
 */
export const CV_PATH = '/cv/Hamed-Hussein-CV.pdf'
export const CV_FILENAME = 'Hamed-Hussein-CV.pdf'
