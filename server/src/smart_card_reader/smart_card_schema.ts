import z from 'zod';

export const cardDataScema = z.object({
  uid: z.string(),
});
