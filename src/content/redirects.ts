export const redirects = {
  '/contact': '/about#contact',
  '/projects': '/work',
  '/skills': '/about',
  '/explore/problems': '/explore/built',
};

export function destination(target: string, search: string, hash = '') {
  const [path, fragment] = target.split('#');
  return path + search + (fragment ? '#' + fragment : hash);
}
