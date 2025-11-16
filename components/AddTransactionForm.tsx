import React, { useState, useEffect } from 'react';
import { Investor } from '../types';

interface AddInvestorFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (investor: { name: string }) => void;
  existingInvestor: Investor | null;
}

const AddInvestorForm: React.FC<AddInvestorFormProps> = ({ isOpen, onClose, onSave, existingInvestor }) => {
  const [name, setName] = useState('');
  const isEditing = !!existingInvestor;

  useEffect(() => {
    if (isEditing) {
      setName(existingInvestor.name);
    } else {
      setName('');
    }
  }, [existingInvestor, isEditing, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    onSave({ name });
  };
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-md m-4 transform transition-all">
        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">{isEditing ? 'Editar Cotista' : 'Adicionar Novo Cotista'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nome do Cotista</label>
            <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800 dark:text-gray-200" required />
          </div>
          
          <div className="flex justify-end gap-4">
            <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition">Cancelar</button>
            <button type="submit" className="py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">{isEditing ? 'Salvar Alterações' : 'Adicionar'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddInvestorForm;