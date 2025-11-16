
import React, { useState } from 'react';
// FIX: Use existing `Contribution` and `Investor` types instead of the non-existent `Transaction`.
import { Contribution, Investor } from '../types';
import { getFinancialInsight } from '../services/geminiService';
import { SparklesIcon } from './icons/SparklesIcon';

interface InsightGeneratorProps {
  // FIX: Update props to work with `Contribution` and `Investor` data.
  contributions: Contribution[];
  investors: Investor[];
}

const InsightGenerator: React.FC<InsightGeneratorProps> = ({ contributions, investors }) => {
  const [insight, setInsight] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerateInsight = async () => {
    setIsLoading(true);
    setError('');
    setInsight('');
    try {
      // FIX: Pass `contributions` and `investors` to the insight generation service.
      const result = await getFinancialInsight(contributions, investors);
      setInsight(result);
    } catch (e) {
      setError('Não foi possível gerar o insight. Tente novamente mais tarde.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
      <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">Análise Financeira com IA</h2>
      {/* FIX: Update condition and text to reflect the context of contributions (aportes). */}
      {contributions.length < 3 ? (
        <p className="text-gray-500 dark:text-gray-400 text-sm">Adicione pelo menos 3 aportes para obter uma análise da IA.</p>
      ) : (
        <>
            <button
            onClick={handleGenerateInsight}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold py-2 px-4 rounded-lg hover:from-purple-600 hover:to-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isLoading ? 'Analisando...' : 'Gerar Insight'}
                {!isLoading && <SparklesIcon className="w-5 h-5" />}
            </button>
            {isLoading && (
                <div className="mt-4 flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                </div>
            )}
            {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
            {insight && (
                <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{insight}</p>
                </div>
            )}
        </>
      )}
    </div>
  );
};

export default InsightGenerator;
