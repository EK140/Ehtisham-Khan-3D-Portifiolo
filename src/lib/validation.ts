import { z } from 'zod';

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(80, 'Name is too long.'),
  email: z.string().trim().email('Enter a valid email address.').max(120, 'Email is too long.'),
  subject: z.string().trim().min(3, 'Enter a subject (3 characters or more).').max(120, 'Subject is too long.'),
  message: z.string().trim().min(10, 'Write at least 10 characters.').max(4000, 'Message is too long (4000 characters max).'),
  website: z.string().optional(), // honeypot: real people leave this empty
  startedAt: z.number().optional(), // when the form was opened, for a timing check
});
export type ContactInput = z.infer<typeof contactSchema>;
