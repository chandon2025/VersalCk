export const today = () => new Date().toLocaleDateString('en-CA');
export const day = (d) => d?.slice(0, 10) || '';
