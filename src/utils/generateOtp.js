export const generateOtp = (digits = 6) => {
  return Math.floor(Math.pow(10, digits-1) + Math.random() * 9 * Math.pow(10, digits-1)).toString();
};

export const generateTokenString = (length = 24) => {
  return Math.random().toString(36).slice(2, 2 + length);
};
