
import React from 'react';
import { TiceReport, AggregatedThreatData } from '../types';
import ShieldIcon from './icons/ShieldIcon';

interface ReportDisplayProps {
  report: TiceReport;
  rawData: AggregatedThreatData | null;
}

const ReportDisplay: React.FC<ReportDisplayProps> = ({ report, rawData }) => {

  const statusClasses = {
    Malicious: 'bg-red-900/50 border-status-malicious text-status-malicious',
    Suspicious: 'bg-orange-900/50 border-status-suspicious text-status-suspicious',
    Benign: 'bg-green-900/50 border-status-benign text-status-benign',
    Unknown: 'bg-gray-700/50 border-brand-subtle text-brand-subtle',
  };

  const getConfidenceColor = (score: number) => {
    if (score > 75) return 'text-status-malicious';
    if (score > 40) return 'text-status-suspicious';
    return 'text-status-benign';
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 space-y-6 animate-fade-in">
      {/* Summary Card */}
      <div className={`p-6 rounded-lg border bg-brand-secondary shadow-lg ${statusClasses[report.reputation]} transition-all duration-300`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
          <div className="flex items-center mb-4 md:mb-0">
            <ShieldIcon status={report.reputation} className="h-12 w-12 mr-4" />
            <div>
              <h2 className="text-2xl font-bold text-brand-text">{report.ipAddress}</h2>
              <p className={`text-xl font-semibold`}>{report.reputation}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-brand-subtle">Confidence Score</p>
            <p className={`text-4xl font-bold ${getConfidenceColor(report.confidenceScore)}`}>{report.confidenceScore}%</p>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Threat Categories */}
        <div className="p-6 rounded-lg bg-brand-secondary shadow-lg border border-brand-light">
          <h3 className="text-lg font-semibold text-brand-accent mb-3">Threat Categories</h3>
          <div className="flex flex-wrap gap-2">
            {report.threatCategories.length > 0 && report.threatCategories[0] !== "N/A" ? (
              report.threatCategories.map((cat, index) => (
                <span key={index} className="px-3 py-1 text-sm font-medium rounded-full bg-brand-light text-brand-text">
                  {cat}
                </span>
              ))
            ) : (
              <p className="text-brand-subtle">No specific threats identified.</p>
            )}
          </div>
        </div>

        {/* Geolocation & ASN */}
        <div className="p-6 rounded-lg bg-brand-secondary shadow-lg border border-brand-light">
          <h3 className="text-lg font-semibold text-brand-accent mb-3">Metadata</h3>
          <div className="space-y-2">
             <p><strong className="text-brand-subtle w-24 inline-block">Location:</strong> {report.geolocation}</p>
             <p><strong className="text-brand-subtle w-24 inline-block">ASN:</strong> {report.asn}</p>
          </div>
        </div>
      </div>
      
      {/* AI Summary */}
      <div className="p-6 rounded-lg bg-brand-secondary shadow-lg border border-brand-light">
        <h3 className="text-lg font-semibold text-brand-accent mb-3">AI Analyst Summary</h3>
        <p className="text-brand-text leading-relaxed">{report.summary}</p>
      </div>

      {/* Recommendation */}
      <div className="p-6 rounded-lg bg-brand-secondary shadow-lg border border-brand-light">
        <h3 className="text-lg font-semibold text-brand-accent mb-3">Recommended Action</h3>
        <p className="text-brand-text font-medium">{report.recommendation}</p>
      </div>
      
       {/* Raw Data */}
       {rawData && (
         <details className="p-6 rounded-lg bg-brand-secondary shadow-lg border border-brand-light">
           <summary className="text-lg font-semibold text-brand-accent cursor-pointer">Raw Intelligence Data</summary>
           <pre className="mt-4 p-4 bg-brand-dark rounded text-sm text-brand-subtle overflow-x-auto">
             {JSON.stringify(rawData, null, 2)}
           </pre>
         </details>
       )}
    </div>
  );
};

export default ReportDisplay;
