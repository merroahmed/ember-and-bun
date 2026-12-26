// True where the tall composition is used: phones held upright and upright tablets.
// The same rule is written as a media query in scenes.css and in the script in index.html.
export const isTall = (w, h) => (w < 820 && w < h * 1.1) || (w <= 1100 && w <= h * 0.9)
