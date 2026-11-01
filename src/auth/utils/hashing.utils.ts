import bcrypt from 'bcrypt';

const SALT_ROUND = 10;

export const hashing = {
  getHash: async (password: string) => {
    const salt = await bcrypt.genSalt(SALT_ROUND);
    const hash = await bcrypt.hash(password, salt);
    return hash;
  },

  check: async (password: string, hash: string) => {
    const isOk = await bcrypt.compare(password, hash);
    return isOk;
  },
};
