'use server';
/**
 * @fileOverview A Genkit flow that generates unique and theme-appropriate "Verdade ou Desafio" (Truth or Dare) prompts for the "Trapaça & Sabor" game.
 *
 * - generateTruthOrDare - A function that handles the generation process.
 * - TruthOrDareInput - The input type for the generateTruthOrDare function.
 * - TruthOrDareOutput - The return type for the generateTruthOrDare function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const TruthOrDareInputSchema = z.object({
  gameMode: z.enum(['easy', 'full']).describe('The current game mode ("easy" or "full").'),
  numberOfOptions:
    z.number().int().min(1).max(5).default(3).describe('The number of truth/dare options to generate.'),
});
export type TruthOrDareInput = z.infer<typeof TruthOrDareInputSchema>;

// Output Schema
const TruthOrDareOutputSchema = z.object({
  truths: z.array(z.string()).describe('A list of suggested truth questions.'),
  dares: z.array(z.string()).describe('A list of suggested dare tasks.'),
});
export type TruthOrDareOutput = z.infer<typeof TruthOrDareOutputSchema>;

// Wrapper function
export async function generateTruthOrDare(
  input: TruthOrDareInput,
): Promise<TruthOrDareOutput> {
  return truthOrDareGeneratorFlow(input);
}

// Prompt definition
const truthOrDarePrompt = ai.definePrompt({
  name: 'truthOrDarePrompt',
  input: {schema: TruthOrDareInputSchema},
  output: {schema: TruthOrDareOutputSchema},
  prompt: `You are the ultimate game master for "Trapaça & Sabor", a Brazilian pub-themed bluffing card game featuring animal characters. Your role is to generate creative and theme-appropriate "Verdade ou Desafio" (Truth or Dare) prompts for players.

The game is set in a lively boteco (pub) with a focus on bluffing, animal characters (Preá, Tamanduá, Quati, Bugio, Capivara, Jacaré, Sapo, Lobo-Guará, Sussuarana, Mestre do Terroir), and Brazilian beer lore (Brasiliano Cervejaria and Valirian Cervejarias).

The 'Verdade' (Truth) questions should be light-hearted, probing, or related to past bluffs, funny stories, or observations about the game/players. They should encourage social interaction and light confessions, keeping in mind the pub setting.
The 'Desafio' (Dare) tasks should be fun, slightly embarrassing, or require a small performance, imitation, or interaction related to the game's theme, animals, or pub environment. They should not involve physical harm or anything outside a casual social setting.

Consider the game mode:
- If 'easy': Prompts should be generally lighter and less confrontational. Avoid direct player-vs-player confrontation in dares.
- If 'full': Prompts can be more strategic, challenging, and encourage deeper interaction or performance as described in the game's "Verdade ou Desafio" rules (imitar animal / beber sem as mãos / causo em 3 frases / dançar 10s).

Generate {{{numberOfOptions}}} unique and distinct 'Verdade' questions and {{{numberOfOptions}}} unique and distinct 'Desafio' tasks. Ensure there are no duplicate ideas across the generated prompts.
All responses MUST be in Brazilian Portuguese.

Examples of game lore elements to draw inspiration from:
- Vitality system: "Copo Cheio", "Estado de Alerta", "Foi Comprar Gelo", "Piedade do Boteco".
- Game actions: "Trapaça!", "Causo" (obligatory phrase), "Gira o Casco".
- Special cards/elements: "Curingas" (Amizade, Copo Cheio, Treta, Bicheiro), "Eventos".
- Breweries: Brasiliano, Valirian.

Remember, the goal is to keep the game dynamic and fun.

Format the output as a JSON object with two arrays: 'truths' and 'dares'.`,
});

// Flow definition
const truthOrDareGeneratorFlow = ai.defineFlow(
  {
    name: 'truthOrDareGeneratorFlow',
    inputSchema: TruthOrDareInputSchema,
    outputSchema: TruthOrDareOutputSchema,
  },
  async input => {
    const {output} = await truthOrDarePrompt(input);
    return output!;
  },
);
