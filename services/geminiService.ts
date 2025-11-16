
import { GoogleGenAI } from "@google/genai";
// FIX: Use existing `Contribution` and `Investor` types instead of the non-existent `Transaction`.
import { Contribution, Investor } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

// FIX: Update function to analyze contributions and investors, not generic transactions.
export const getFinancialInsight = async (contributions: Contribution[], investors: Investor[]): Promise<string> => {
  if (contributions.length === 0) {
    return "Não há aportes para analisar.";
  }

  // FIX: Process contributions with investor names for better context for the AI model.
  const investorMap = new Map(investors.map(i => [i.id, i.name]));
  const formattedContributions = contributions.map(c => {
    const investorName = investorMap.get(c.investorId) || 'Desconhecido';
    // FIX: Property 'amount' does not exist on type 'Contribution'. Use 'amountInBRL' instead.
    return `- Aporte de ${investorName}: R$ ${c.amountInBRL.toFixed(2)} em ${c.date}`;
  }).join('\n');

  // FIX: Update prompt to be relevant for fund analysis instead of personal finance.
  const prompt = `
    Você é um analista de investimentos especialista em fundos.
    Analise a seguinte lista de aportes (contribuições) para um fundo de investimento e forneça um resumo claro e conciso, seguido por 3 insights ou observações sobre a carteira de cotistas do fundo.

    Os insights devem ser práticos e baseados nos dados fornecidos. Fale com o gestor do fundo de forma profissional e direta.

    Formato da resposta:
    **Resumo dos Aportes:**
    [Um breve resumo do período, mencionando o número de aportes, valor total aportado e talvez o aporte médio.]

    **Análise e Insights:**
    1. [Primeiro insight sobre a distribuição dos aportes, concentração em cotistas, etc.]
    2. [Segundo insight sobre a frequência ou volume dos aportes.]
    3. [Terceiro insight ou sugestão para o gestor do fundo.]

    Aqui estão os dados dos aportes:
    ${formattedContributions}
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Falha ao se comunicar com o serviço de IA.");
  }
};
