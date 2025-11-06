
import React, { useState } from 'react';
import IpInputForm from './components/IpInputForm';
import ReportDisplay from './components/ReportDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import { getIpReputation } from './services/threatIntelService';
import { generateThreatReport } from './services/geminiService';
import { TiceReport, AggregatedThreatData } from './types';

function App() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [report, setReport] = useState<TiceReport | null>(null);
  const [rawData, setRawData] = useState<AggregatedThreatData | null>(null);

  const handleScan = async (ip: string) => {
    setIsLoading(true);
    setError('');
    setReport(null);
    setRawData(null);

    try {
      // Step 1: Aggregate data from mock threat intel sources
      const aggregatedData = await getIpReputation(ip);
      setRawData(aggregatedData);

      // Step 2: Send aggregated data to Gemini for analysis
      const finalReport = await generateThreatReport(aggregatedData);
      setReport(finalReport);

    } catch (err) {
      console.error(err);
      setError('An error occurred while analyzing the IP. Please check the console.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark font-sans p-4 sm:p-6 md:p-8">
      <div className="container mx-auto max-w-5xl">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-bold text-brand-text">
            AI Threat Intelligence Correlation Engine
          </h1>
          <p className="text-lg text-brand-accent mt-2">
            Unified Threat Profiling for Cybercrime Investigators
          </p>
        </header>

        <main>
          <IpInputForm onScan={handleScan} isLoading={isLoading} />

          <div className="mt-12">
            {isLoading && <LoadingSpinner />}
            {error && <p className="text-center text-red-500">{error}</p>}
            {report && <ReportDisplay report={report} rawData={rawData} />}
             {!isLoading && !report && (
                <div className="text-center text-brand-subtle mt-16">
                    <p>Enter an IP address to begin analysis.</p>
                    <p className="text-sm">Try <code className="bg-brand-secondary px-1 rounded">8.8.8.8</code> (benign) or <code className="bg-brand-secondary px-1 rounded">91.241.19.84</code> (malicious).</p>
                </div>
            )}
          </div>
        </main>
        
        <footer className="text-center mt-16 text-brand-subtle text-sm">
            <p>TICE | Powered by Gemini</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
