
import React, { useState } from 'react';
import SearchIcon from './icons/SearchIcon';

interface IpInputFormProps {
  onScan: (ip: string) => void;
  isLoading: boolean;
}

const IpInputForm: React.FC<IpInputFormProps> = ({ onScan, isLoading }) => {
  const [ip, setIp] = useState<string>('');
  const [error, setError] = useState<string>('');

  const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (ipRegex.test(ip)) {
      setError('');
      onScan(ip);
    } else {
      setError('Please enter a valid IPv4 address.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="flex items-center border-b-2 border-brand-accent py-2">
        <input
          className="appearance-none bg-transparent border-none w-full text-brand-text mr-3 py-1 px-2 leading-tight focus:outline-none placeholder-brand-subtle"
          type="text"
          placeholder="Enter IP Address (e.g., 91.241.19.84)"
          aria-label="IP address"
          value={ip}
          onChange={(e) => setIp(e.target.value)}
          disabled={isLoading}
        />
        <button
          className="flex-shrink-0 bg-brand-accent hover:bg-teal-700 border-brand-accent hover:border-teal-700 text-sm border-4 text-white py-1 px-2 rounded-lg flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? 'Scanning...' : <><SearchIcon className="h-5 w-5 mr-2" /> Analyze</>}
        </button>
      </div>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </form>
  );
};

export default IpInputForm;
